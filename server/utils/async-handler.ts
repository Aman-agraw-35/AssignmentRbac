import { NextFunction, Request, Response, RequestHandler } from "express";

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown> | unknown;

export function asyncHandler(handler: Handler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch((error) => {
      console.error(`${req.method} ${req.originalUrl} failed`, error);
      next(error);
    });
  };
}

