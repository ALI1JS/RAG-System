-- CreateTable
CREATE TABLE "Contents" (
    "id" TEXT NOT NULL,
    "docTitle" TEXT NOT NULL,
    "docPath" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contents_pkey" PRIMARY KEY ("id")
);
