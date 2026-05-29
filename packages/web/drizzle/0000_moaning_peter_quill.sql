CREATE TABLE `activity_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`created_at` integer,
	`method` text NOT NULL,
	`path` text NOT NULL,
	`status_code` integer,
	`ip` text,
	`user_agent` text,
	`api_key_id` integer,
	`api_key_nome` text,
	`duration_ms` integer,
	`evento` text
);
--> statement-breakpoint
CREATE TABLE `api_keys` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nome` text NOT NULL,
	`key_hash` text NOT NULL,
	`key_prefix` text NOT NULL,
	`ativo` integer DEFAULT true NOT NULL,
	`created_at` integer,
	`last_used_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `api_keys_key_hash_unique` ON `api_keys` (`key_hash`);--> statement-breakpoint
CREATE TABLE `apoiador_emails` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`apoiador_id` integer NOT NULL,
	`email` text NOT NULL,
	FOREIGN KEY (`apoiador_id`) REFERENCES `apoiadores`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `apoiador_tags` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`apoiador_id` integer NOT NULL,
	`tag_id` integer NOT NULL,
	FOREIGN KEY (`apoiador_id`) REFERENCES `apoiadores`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `apoiador_whatsapps` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`apoiador_id` integer NOT NULL,
	`whatsapp` text NOT NULL,
	FOREIGN KEY (`apoiador_id`) REFERENCES `apoiadores`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `apoiadores` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`cpf` text(14) NOT NULL,
	`nome` text NOT NULL,
	`slug` text,
	`lideranca_id` integer,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`lideranca_id`) REFERENCES `apoiadores`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `apoiadores_cpf_unique` ON `apoiadores` (`cpf`);--> statement-breakpoint
CREATE UNIQUE INDEX `apoiadores_slug_unique` ON `apoiadores` (`slug`);--> statement-breakpoint
CREATE TABLE `candidato` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`cpf` text(14),
	`nome_completo` text,
	`nome_urna` text,
	`partido` text,
	`numero_partido` text,
	`numero_urna` text,
	`logo_partido_url` text,
	`divulga_cand_url` text,
	`website` text,
	`instagram` text,
	`facebook` text,
	`kwai` text,
	`tiktok` text,
	`youtube` text,
	`bio` text,
	`observacoes` text,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `candidato_emails` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`candidato_id` integer NOT NULL,
	`email` text NOT NULL,
	`label` text DEFAULT 'Principal' NOT NULL,
	FOREIGN KEY (`candidato_id`) REFERENCES `candidato`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `candidato_enderecos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`candidato_id` integer NOT NULL,
	`tipo` text DEFAULT 'Residência' NOT NULL,
	`logradouro` text,
	`numero` text,
	`complemento` text,
	`bairro` text,
	`localidade` text,
	`uf` text(2),
	`cep` text(9),
	FOREIGN KEY (`candidato_id`) REFERENCES `candidato`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `candidato_links` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`candidato_id` integer NOT NULL,
	`tipo` text NOT NULL,
	`url` text NOT NULL,
	`ordem` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`candidato_id`) REFERENCES `candidato`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `candidato_whatsapps` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`candidato_id` integer NOT NULL,
	`numero` text NOT NULL,
	`label` text DEFAULT 'Principal' NOT NULL,
	FOREIGN KEY (`candidato_id`) REFERENCES `candidato`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `configuracoes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`titulo` text DEFAULT 'Mobiliza 2026' NOT NULL,
	`favicon_url` text,
	`logo_url` text,
	`logo_dark_url` text,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `grupo_responsaveis` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`grupo_id` integer NOT NULL,
	`apoiador_id` integer NOT NULL,
	FOREIGN KEY (`grupo_id`) REFERENCES `grupos`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`apoiador_id`) REFERENCES `apoiadores`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `grupos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nome_grupo` text NOT NULL,
	`link_whatsapp` text,
	`logradouro_id` integer,
	`complemento` text,
	`latitude` real,
	`longitude` real,
	`slug` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`logradouro_id`) REFERENCES `logradouros`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `grupos_slug_unique` ON `grupos` (`slug`);--> statement-breakpoint
CREATE TABLE `logradouros` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`logradouro` text NOT NULL,
	`bairro` text NOT NULL,
	`localidade` text NOT NULL,
	`uf` text(2) NOT NULL,
	`cep` text(9) NOT NULL,
	`latitude` real,
	`longitude` real,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `logradouros_cep_unique` ON `logradouros` (`cep`);--> statement-breakpoint
CREATE TABLE `tags` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nome` text NOT NULL,
	`cor` text DEFAULT '#16A34A' NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
