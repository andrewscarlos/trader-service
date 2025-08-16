-- CreateTable
CREATE TABLE "public"."Users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "salt" TEXT NOT NULL,
    "telegramId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Symbols" (
    "symbol" VARCHAR(20) NOT NULL,
    "base" VARCHAR(20) NOT NULL,
    "quote" VARCHAR(20) NOT NULL,
    "stepSize" VARCHAR(20) NOT NULL,
    "tickSize" VARCHAR(20) NOT NULL,
    "minNotional" VARCHAR(20) NOT NULL,
    "minLoteSize" VARCHAR(20) NOT NULL,
    "basePrecision" INTEGER NOT NULL,
    "quotePrecision" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Symbols_pkey" PRIMARY KEY ("symbol")
);

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_key" ON "public"."Users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Users_telegramId_key" ON "public"."Users"("telegramId");

-- CreateIndex
CREATE INDEX "Symbols_base_idx" ON "public"."Symbols"("base");

-- CreateIndex
CREATE INDEX "Symbols_quote_idx" ON "public"."Symbols"("quote");
