package grpc

import (
	"context"
	"log/slog"
	"time"

	"google.golang.org/grpc"
)

func RequestDeadlineInterceptor(defaultTimeout time.Duration) grpc.UnaryServerInterceptor {
	return func(
		ctx context.Context,
		req any,
		info *grpc.UnaryServerInfo,
		handler grpc.UnaryHandler,
	) (any, error) {
		if _, ok := ctx.Deadline(); ok || defaultTimeout <= 0 {
			return handler(ctx, req)
		}

		deadlineCtx, cancel := context.WithTimeout(ctx, defaultTimeout)
		defer cancel()
		return handler(deadlineCtx, req)
	}
}

func ErrorLoggingInterceptor(logger *slog.Logger) grpc.UnaryServerInterceptor {
	return func(
		ctx context.Context,
		req any,
		info *grpc.UnaryServerInfo,
		handler grpc.UnaryHandler,
	) (any, error) {
		resp, err := handler(ctx, req)
		if err != nil {
			logger.Warn("grpc request failed", "method", info.FullMethod, "error", err)
		}
		return resp, err
	}
}
