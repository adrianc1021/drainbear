-- 後台「網站自己記錄」流量統計用的瀏覽記錄表（2026-12）
-- 套用方式見 docs/ADMIN-SETUP.md：喺 MySQL 執行本檔一次即可（可重複執行無害）。
CREATE TABLE IF NOT EXISTS `pageViews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`path` varchar(300) NOT NULL,
	`referrerHost` varchar(200),
	`device` enum('mobile','tablet','desktop') NOT NULL DEFAULT 'desktop',
	`visitorHash` varchar(64) NOT NULL,
	`viewedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pageViews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `pageViews_viewedAt_idx` ON `pageViews` (`viewedAt`);
--> statement-breakpoint
CREATE INDEX `pageViews_path_idx` ON `pageViews` (`path`);
