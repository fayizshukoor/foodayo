import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Response } from "express";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        const isHttpException = exception instanceof HttpException;
        const status = isHttpException
            ? exception.getStatus()
            : HttpStatus.INTERNAL_SERVER_ERROR;

        let code = 'INTERNAL_SERVER_ERROR';
        let message = 'An Unexpected error occurred.';

        if (isHttpException) {
            const res = exception.getResponse();
            if (typeof res === 'string') {
                message = res;
                code = HttpStatus[status] ?? 'ERROR';
            } else if (typeof res === 'object' && res !== null) {
                const body = res as Record<string, unknown>;
                message = Array.isArray(body.message)
                    ? body.message.join(', ')
                    : String(body.message ?? exception.message);
                code = String(body.code ?? body.error ?? HttpStatus[status] ?? 'ERROR')
                    .toUpperCase()
                    .replace(/\s+/g, '_');
            }
        }

        response.status(status).json({
            status: 'error',
            data: null,
            error: {
                code,
                message,
            },
        });
    }
}