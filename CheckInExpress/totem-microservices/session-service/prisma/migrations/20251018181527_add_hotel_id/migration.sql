-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "hotel_id" TEXT NOT NULL,
    "totem_id" TEXT NOT NULL,
    "operation_type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "reservation_code" TEXT,
    "started_at" TIMESTAMP(3) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "completed_at" TIMESTAMP(3),
    "guest_data" JSONB,
    "hotel_data" JSONB,
    "qr_validated" BOOLEAN NOT NULL DEFAULT false,
    "facial_validated" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "sessions_hotel_id_idx" ON "sessions"("hotel_id");

-- CreateIndex
CREATE INDEX "sessions_totem_id_idx" ON "sessions"("totem_id");

-- CreateIndex
CREATE INDEX "sessions_status_idx" ON "sessions"("status");

-- CreateIndex
CREATE INDEX "sessions_expires_at_idx" ON "sessions"("expires_at");

-- CreateIndex
CREATE INDEX "sessions_hotel_id_status_idx" ON "sessions"("hotel_id", "status");

-- CreateIndex
CREATE INDEX "sessions_hotel_id_totem_id_idx" ON "sessions"("hotel_id", "totem_id");
