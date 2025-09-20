import { prisma } from './prisma';
import { LogAction, LogModule, LogStatus } from '@prisma/client';

interface ActivityLogOptions {
  userId?: string;
  action: LogAction;
  module: LogModule;
  description: string;
  details?: any;
  status?: LogStatus;
  resourceId?: string;
  resourceType?: string;
  ipAddress?: string;
  userAgent?: string;
}

export async function createActivityLog(options: ActivityLogOptions) {
  const {
    userId,
    action,
    module,
    description,
    details,
    status = 'SUCCESS',
    resourceId,
    resourceType,
    ipAddress,
    userAgent
  } = options;

  await prisma.userActivityLog.create({
    data: {
      id: crypto.randomUUID(),
      userId: userId || null,
      action,
      module,
      description,
      status,
      resourceId: resourceId || null,
      resourceType: resourceType || null,
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
      metadata: details ? details : undefined,
    }
  });
}