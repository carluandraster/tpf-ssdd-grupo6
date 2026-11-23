import { HttpException, HttpStatus } from '@nestjs/common';

export interface ProblemFieldError {
  field: string;
  message: string;
}

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  code: string;
  errors?: ProblemFieldError[];
}

export interface ProblemExceptionOptions {
  status: HttpStatus | number;
  code: string;
  detail: string;
  title?: string;
  type?: string;
  errors?: ProblemFieldError[];
  headers?: Record<string, string>;
}

const DEFAULT_TITLES: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  422: 'Unprocessable Entity',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
};

export function defaultTitleForStatus(status: number): string {
  return DEFAULT_TITLES[status] ?? 'Error';
}

export function buildProblemType(code: string): string {
  return `urn:sdtp:problem:${code.toLowerCase().replace(/_/g, '-')}`;
}

export class ProblemException extends HttpException {
  readonly problem: ProblemDetails;
  readonly headers?: Record<string, string>;

  constructor(options: ProblemExceptionOptions) {
    const problem: ProblemDetails = {
      type: options.type ?? buildProblemType(options.code),
      title: options.title ?? defaultTitleForStatus(options.status),
      status: options.status,
      detail: options.detail,
      code: options.code,
      ...(options.errors && options.errors.length > 0 ? { errors: options.errors } : {}),
    };
    super(problem, options.status);
    this.problem = problem;
    this.headers = options.headers;
  }
}
