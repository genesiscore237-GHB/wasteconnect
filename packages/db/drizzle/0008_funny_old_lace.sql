ALTER TABLE "complaints" ADD COLUMN "category" varchar(40) DEFAULT 'other' NOT NULL;--> statement-breakpoint
ALTER TABLE "complaints" ADD COLUMN "notes" jsonb DEFAULT '[]'::jsonb NOT NULL;