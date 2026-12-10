import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  clearAdminSessionCookie,
  clearLoginFailures,
  isAdminPasswordConfigured,
  isAdminRequest,
  isLoginRateLimited,
  issueAdminSession,
  recordLoginFailure,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "./_core/adminAuth";
import { getSessionCookieOptions } from "./_core/cookies";
import { requestIp, userAgentOf } from "./_core/requestMeta";
import { systemRouter } from "./_core/systemRouter";
import { adminAccessProcedure, publicProcedure, router } from "./_core/trpc";
import { createInquiry, listInquiries, updateInquiryStatus } from "./db";
import { InquiryRateLimit } from "./inquiryRateLimit";
import { getBuiltinTraffic } from "./analytics/builtin";
import { getGa4Traffic, isGa4Configured } from "./analytics/ga4";
import {
  caseSaveInput,
  deleteCase,
  getCase,
  imageUploadInput,
  listCases,
  saveCase,
  uploadImage,
} from "./sanityAdmin";

const inquiryRateLimit = new InquiryRateLimit();

const trafficDaysInput = z.object({
  days: z.number().int().min(1).max(90).default(7),
});

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  inquiry: router({
    /** 公開：訪客提交服務查詢，持久保存到資料庫 */
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().trim().min(1, "請輸入稱呼").max(100),
          phone: z
            .string()
            .trim()
            .min(8, "請輸入有效電話")
            .max(30)
            .regex(/^[0-9+\-\s()]+$/, "電話格式不正確"),
          serviceType: z.enum([
            "residential",
            "commercial",
            "hydrojet",
            "cctv",
            "other",
          ]),
          district: z.string().trim().max(50).optional(),
          message: z.string().trim().max(2000).optional(),
          landingPage: z.string().trim().max(500).optional(),
          gclid: z
            .string()
            .trim()
            .max(300)
            .regex(/^[A-Za-z0-9._~-]+$/)
            .optional(),
          clickIdType: z
            .enum(["gclid", "dclid", "gbraid", "wbraid"])
            .optional(),
          website: z.string().max(200).optional(),
          recaptchaToken: z.string().max(4000).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (input.website)
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid submission",
          });
        const ip = requestIp(ctx.req);
        if (!inquiryRateLimit.consume(ip)) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: "提交次數過多，請稍後再試。",
          });
        }
        const { website: _website, recaptchaToken, ...storedInput } = input;
        if (process.env.RECAPTCHA_SECRET_KEY) {
          if (!recaptchaToken)
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "請完成安全驗證。",
            });
          const response = await fetch(
            "https://www.google.com/recaptcha/api/siteverify",
            {
              method: "POST",
              headers: { "content-type": "application/x-www-form-urlencoded" },
              body: new URLSearchParams({
                secret: process.env.RECAPTCHA_SECRET_KEY,
                response: recaptchaToken,
              }),
            }
          );
          const result = (await response.json()) as {
            success?: boolean;
            score?: number;
            action?: string;
          };
          console.info("[Inquiry] reCAPTCHA check", {
            success: result.success,
            score: result.score,
            action: result.action,
          });
          if (
            !result.success ||
            (result.score ?? 0) < 0.35 ||
            result.action !== "inquiry_submit"
          ) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "安全驗證未通過。",
            });
          }
        }
        const userAgent =
          typeof ctx.req.get === "function"
            ? ctx.req.get("user-agent")?.slice(0, 500)
            : undefined;
        try {
          return await createInquiry({
            ...storedInput,
            sourceIp: ip,
            userAgent,
          });
        } catch (error) {
          console.error(
            "[Inquiry] database insert failed",
            error instanceof Error ? error.message : "unknown error"
          );
          throw error;
        }
      }),

    /** 後台：查看所有查詢紀錄 */
    list: adminAccessProcedure.query(() => listInquiries()),

    /** 後台：更新處理狀態 */
    updateStatus: adminAccessProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          status: z.enum(["new", "contacted", "completed", "cancelled"]),
        })
      )
      .mutation(({ input }) => updateInquiryStatus(input.id, input.status)),
  }),

  /**
   * 後台（老闆用）：密碼登入、流量總覽、工程案例管理。
   * 全部經 adminAccessProcedure 保護；登入頁只用到 auth.status / auth.login。
   */
  admin: router({
    auth: router({
      status: publicProcedure.query(async ({ ctx }) => ({
        passwordConfigured: isAdminPasswordConfigured(),
        authenticated: await isAdminRequest(ctx.req),
      })),
      login: publicProcedure
        .input(z.object({ password: z.string().min(1).max(200) }))
        .mutation(async ({ input, ctx }) => {
          if (!isAdminPasswordConfigured()) {
            throw new TRPCError({
              code: "PRECONDITION_FAILED",
              message:
                "後台未設定登入密碼。請在伺服器環境變數加入 ADMIN_PASSWORD。",
            });
          }
          const ip = requestIp(ctx.req);
          if (isLoginRateLimited(ip)) {
            throw new TRPCError({
              code: "TOO_MANY_REQUESTS",
              message: "嘗試次數太多，請等 15 分鐘後再試。",
            });
          }
          if (!verifyAdminPassword(input.password)) {
            recordLoginFailure(ip);
            throw new TRPCError({
              code: "UNAUTHORIZED",
              message: "密碼唔正確，請再試一次。",
            });
          }
          clearLoginFailures(ip);
          const token = await issueAdminSession();
          setAdminSessionCookie(ctx.req, ctx.res, token);
          console.info("[Admin] Login success", {
            ip,
            userAgent: userAgentOf(ctx.req).slice(0, 120),
          });
          return { ok: true } as const;
        }),
      logout: publicProcedure.mutation(({ ctx }) => {
        clearAdminSessionCookie(ctx.req, ctx.res);
        return { ok: true } as const;
      }),
      me: adminAccessProcedure.query(({ ctx }) => ({
        authenticated: true as const,
        method:
          ctx.user?.role === "admin"
            ? ("manus" as const)
            : ("password" as const),
      })),
    }),

    traffic: router({
      builtin: adminAccessProcedure
        .input(trafficDaysInput)
        .query(({ input }) => getBuiltinTraffic(input.days)),
      ga4: adminAccessProcedure
        .input(trafficDaysInput)
        .query(({ input }) => getGa4Traffic(input.days)),
      config: adminAccessProcedure.query(() => ({
        ga4Configured: isGa4Configured(),
        demoMode: process.env.ADMIN_PREVIEW_DEMO === "1",
      })),
    }),

    cases: router({
      list: adminAccessProcedure.query(() => listCases()),
      get: adminAccessProcedure
        .input(z.object({ id: z.string().trim().min(1).max(200) }))
        .query(({ input }) => getCase(input.id)),
      save: adminAccessProcedure
        .input(caseSaveInput)
        .mutation(({ input }) => saveCase(input)),
      remove: adminAccessProcedure
        .input(z.object({ id: z.string().trim().min(1).max(200) }))
        .mutation(async ({ input }) => {
          await deleteCase(input.id);
          return { ok: true } as const;
        }),
      uploadImage: adminAccessProcedure
        .input(imageUploadInput)
        .mutation(({ input }) => uploadImage(input.dataUrl, input.filename)),
    }),
  }),
});

export type AppRouter = typeof appRouter;
