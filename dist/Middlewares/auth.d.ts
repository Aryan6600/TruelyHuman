import type { NextFunction, Request, Response } from 'express';
declare global {
    namespace Express {
        interface Request {
            authUserId?: string;
        }
    }
}
export declare function clearAuthCookies(res: Response): void;
export declare function requireAuth(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=auth.d.ts.map