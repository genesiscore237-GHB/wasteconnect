CREATE TABLE "client_contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"client_id" uuid NOT NULL,
	"name" varchar(160) NOT NULL,
	"role" varchar(80),
	"phone" varchar(40),
	"email" varchar(254),
	"is_primary" boolean DEFAULT false NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "clients" ALTER COLUMN "type" SET DATA TYPE varchar(32);--> statement-breakpoint
ALTER TABLE "clients" ALTER COLUMN "phone" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "addresses" ADD COLUMN "zone_id" uuid;--> statement-breakpoint
ALTER TABLE "addresses" ADD COLUMN "access_instructions" text;--> statement-breakpoint
ALTER TABLE "addresses" ADD COLUMN "site_contact_name" varchar(160);--> statement-breakpoint
ALTER TABLE "addresses" ADD COLUMN "site_contact_phone" varchar(40);--> statement-breakpoint
ALTER TABLE "clients" ADD COLUMN "notification_preference" varchar(16) DEFAULT 'email' NOT NULL;--> statement-breakpoint
ALTER TABLE "requests" ADD COLUMN "client_name_snapshot" varchar(160) NOT NULL;--> statement-breakpoint
ALTER TABLE "requests" ADD COLUMN "client_phone_snapshot" varchar(40) NOT NULL;--> statement-breakpoint
ALTER TABLE "requests" ADD COLUMN "client_email_snapshot" varchar(254);--> statement-breakpoint
ALTER TABLE "requests" ADD COLUMN "address_snapshot" jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "client_contacts" ADD CONSTRAINT "client_contacts_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "client_contacts" ADD CONSTRAINT "client_contacts_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "client_contacts_tenant_client_idx" ON "client_contacts" USING btree ("tenant_id","client_id");--> statement-breakpoint
ALTER TABLE "addresses" ADD CONSTRAINT "addresses_zone_id_service_zones_id_fk" FOREIGN KEY ("zone_id") REFERENCES "public"."service_zones"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "client_contacts" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "client_contacts" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
DROP POLICY IF EXISTS tenant_isolation ON "client_contacts";
--> statement-breakpoint
CREATE POLICY tenant_isolation ON "client_contacts"
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);