CREATE TABLE "request_status_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"request_id" uuid NOT NULL,
	"from_status" varchar(32),
	"to_status" varchar(32) NOT NULL,
	"actor_id" uuid,
	"reason" text,
	"visible_to_client" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "request_status_history" ADD CONSTRAINT "request_status_history_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_status_history" ADD CONSTRAINT "request_status_history_request_id_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_status_history" ADD CONSTRAINT "request_status_history_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "request_status_history_tenant_request_idx" ON "request_status_history" USING btree ("tenant_id","request_id");--> statement-breakpoint
CREATE INDEX "request_status_history_request_created_idx" ON "request_status_history" USING btree ("request_id","created_at");--> statement-breakpoint

-- RLS deny-by-default + registre append-only (aligné sur 0001_rls.sql).
ALTER TABLE "request_status_history" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "request_status_history" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY tenant_isolation ON "request_status_history"
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);--> statement-breakpoint
CREATE TRIGGER request_status_history_append_only
  BEFORE UPDATE OR DELETE ON "request_status_history"
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();--> statement-breakpoint