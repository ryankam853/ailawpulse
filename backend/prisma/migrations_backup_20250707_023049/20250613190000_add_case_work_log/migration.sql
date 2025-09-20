-- CreateTable
CREATE TABLE "CaseWorkLog" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "workDate" TIMESTAMP(3) NOT NULL,
    "workHours" DOUBLE PRECISION NOT NULL,
    "caseId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CaseWorkLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "CaseWorkLog" ADD CONSTRAINT "CaseWorkLog_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseWorkLog" ADD CONSTRAINT "CaseWorkLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE; 