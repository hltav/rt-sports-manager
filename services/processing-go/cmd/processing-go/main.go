package main

import (
	"context"
	"errors"
	"log/slog"
	"net"
	"os"
	"os/signal"
	"syscall"
	"time"

	processingv1 "github.com/hltav/rt-sports-manager/services/processing-go/gen/go/processing/v1"
	"github.com/hltav/rt-sports-manager/services/processing-go/internal/config"
	processinggrpc "github.com/hltav/rt-sports-manager/services/processing-go/internal/grpc"
	"google.golang.org/grpc"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))

	cfg, err := config.FromEnv()
	if err != nil {
		logger.Error("invalid configuration", "error", err)
		os.Exit(1)
	}

	listener, err := net.Listen("tcp", cfg.GRPCAddr)
	if err != nil {
		logger.Error("failed to listen", "addr", cfg.GRPCAddr, "error", err)
		os.Exit(1)
	}

	server := grpc.NewServer(
		grpc.ChainUnaryInterceptor(
			processinggrpc.RequestDeadlineInterceptor(cfg.DefaultRPCTimeout),
			processinggrpc.ErrorLoggingInterceptor(logger),
		),
	)
	processingv1.RegisterProcessingServiceServer(server, processinggrpc.NewServer(cfg.Version))

	errCh := make(chan error, 1)
	go func() {
		logger.Info("processing-go grpc server started", "addr", cfg.GRPCAddr, "version", cfg.Version)
		errCh <- server.Serve(listener)
	}()

	signalCtx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	select {
	case <-signalCtx.Done():
		logger.Info("shutdown signal received")
	case err := <-errCh:
		if err != nil && !errors.Is(err, grpc.ErrServerStopped) {
			logger.Error("grpc server failed", "error", err)
			os.Exit(1)
		}
		return
	}

	done := make(chan struct{})
	go func() {
		server.GracefulStop()
		close(done)
	}()

	select {
	case <-done:
		logger.Info("processing-go grpc server stopped")
	case <-time.After(cfg.ShutdownTimeout):
		logger.Warn("graceful shutdown timed out; forcing stop")
		server.Stop()
	}
}
