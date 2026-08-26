package config

import (
	"fmt"
	"os"
	"time"
)

const (
	defaultGRPCAddr       = ":50051"
	defaultVersion        = "dev"
	defaultRPCTimeout     = 2 * time.Second
	defaultShutdownTimout = 5 * time.Second
)

type Config struct {
	GRPCAddr          string
	Version           string
	DefaultRPCTimeout time.Duration
	ShutdownTimeout   time.Duration
}

func FromEnv() (Config, error) {
	rpcTimeout, err := durationFromEnv("PROCESSING_GO_RPC_TIMEOUT", defaultRPCTimeout)
	if err != nil {
		return Config{}, err
	}

	shutdownTimeout, err := durationFromEnv("PROCESSING_GO_SHUTDOWN_TIMEOUT", defaultShutdownTimout)
	if err != nil {
		return Config{}, err
	}

	return Config{
		GRPCAddr:          stringFromEnv("PROCESSING_GO_GRPC_ADDR", defaultGRPCAddr),
		Version:           stringFromEnv("PROCESSING_GO_VERSION", defaultVersion),
		DefaultRPCTimeout: rpcTimeout,
		ShutdownTimeout:   shutdownTimeout,
	}, nil
}

func stringFromEnv(key string, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}

func durationFromEnv(key string, fallback time.Duration) (time.Duration, error) {
	value := os.Getenv(key)
	if value == "" {
		return fallback, nil
	}

	duration, err := time.ParseDuration(value)
	if err != nil {
		return 0, fmt.Errorf("%s must be a Go duration: %w", key, err)
	}
	if duration <= 0 {
		return 0, fmt.Errorf("%s must be greater than zero", key)
	}
	return duration, nil
}
