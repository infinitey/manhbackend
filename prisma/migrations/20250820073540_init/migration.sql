-- CreateTable
CREATE TABLE "public"."Vital" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "heartRate" INTEGER NOT NULL,
    "temperature" DOUBLE PRECISION NOT NULL,
    "timestamp" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vital_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Vital_workerId_timestamp_idx" ON "public"."Vital"("workerId", "timestamp" DESC);
