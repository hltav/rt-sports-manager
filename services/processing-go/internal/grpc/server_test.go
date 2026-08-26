package grpc

import (
	"context"
	"errors"
	"net"
	"testing"
	"time"

	processingv1 "github.com/hltav/rt-sports-manager/services/processing-go/gen/go/processing/v1"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/status"
	"google.golang.org/grpc/test/bufconn"
)

const bufSize = 1024 * 1024

func TestNormalizeText(t *testing.T) {
	t.Parallel()

	got := NormalizeText("  RT   Sports\nManager  ")
	if got != "rt sports manager" {
		t.Fatalf("NormalizeText() = %q", got)
	}
}

func TestServerNormalizeText(t *testing.T) {
	t.Parallel()

	server := NewServer("test")
	resp, err := server.NormalizeText(context.Background(), &processingv1.NormalizeTextRequest{
		Text: "  GO\tRPC  ",
	})
	if err != nil {
		t.Fatalf("NormalizeText returned error: %v", err)
	}
	if resp.NormalizedText != "go rpc" {
		t.Fatalf("normalized text = %q", resp.NormalizedText)
	}
	if resp.WordCount != 2 {
		t.Fatalf("word count = %d", resp.WordCount)
	}
	if resp.RuneCount != 6 {
		t.Fatalf("rune count = %d", resp.RuneCount)
	}
}

func TestServerNormalizeTextValidation(t *testing.T) {
	t.Parallel()

	_, err := NewServer("test").NormalizeText(context.Background(), &processingv1.NormalizeTextRequest{
		Text: "   ",
	})
	if status.Code(err) != codes.InvalidArgument {
		t.Fatalf("code = %s, want %s", status.Code(err), codes.InvalidArgument)
	}
}

func TestServerPropagatesCanceledContext(t *testing.T) {
	t.Parallel()

	ctx, cancel := context.WithCancel(context.Background())
	cancel()

	_, err := NewServer("test").Check(ctx, &processingv1.CheckRequest{})
	if status.Code(err) != codes.Canceled {
		t.Fatalf("code = %s, want %s", status.Code(err), codes.Canceled)
	}
}

func TestProcessingServiceIntegration(t *testing.T) {
	t.Parallel()

	ctx := context.Background()
	client, stop := newBufConnClient(t)
	defer stop()

	check, err := client.Check(ctx, &processingv1.CheckRequest{ClientName: "test"})
	if err != nil {
		t.Fatalf("Check returned error: %v", err)
	}
	if check.Status != "SERVING" || check.Service != serviceName || check.Version != "test" {
		t.Fatalf("unexpected check response: %+v", check)
	}

	normalized, err := client.NormalizeText(ctx, &processingv1.NormalizeTextRequest{Text: "  Alpha   BETA "})
	if err != nil {
		t.Fatalf("NormalizeText returned error: %v", err)
	}
	if normalized.NormalizedText != "alpha beta" {
		t.Fatalf("normalized text = %q", normalized.NormalizedText)
	}
}

func TestInterceptorAddsDeadline(t *testing.T) {
	t.Parallel()

	interceptor := RequestDeadlineInterceptor(10 * time.Millisecond)
	_, err := interceptor(context.Background(), nil, &grpc.UnaryServerInfo{FullMethod: "/test"}, func(ctx context.Context, req any) (any, error) {
		deadline, ok := ctx.Deadline()
		if !ok {
			t.Fatal("expected deadline")
		}
		if time.Until(deadline) <= 0 {
			t.Fatal("expected future deadline")
		}
		return nil, nil
	})
	if err != nil {
		t.Fatalf("interceptor returned error: %v", err)
	}
}

func newBufConnClient(t *testing.T) (processingv1.ProcessingServiceClient, func()) {
	t.Helper()

	listener := bufconn.Listen(bufSize)
	server := grpc.NewServer(grpc.UnaryInterceptor(RequestDeadlineInterceptor(time.Second)))
	processingv1.RegisterProcessingServiceServer(server, NewServer("test"))

	errCh := make(chan error, 1)
	go func() {
		errCh <- server.Serve(listener)
	}()

	conn, err := grpc.NewClient(
		"passthrough:///bufnet",
		grpc.WithContextDialer(func(ctx context.Context, target string) (net.Conn, error) {
			return listener.DialContext(ctx)
		}),
		grpc.WithTransportCredentials(insecure.NewCredentials()),
	)
	if err != nil {
		t.Fatalf("grpc.NewClient: %v", err)
	}

	stop := func() {
		_ = conn.Close()
		server.Stop()
		_ = listener.Close()
		if err := <-errCh; err != nil && !errors.Is(err, grpc.ErrServerStopped) {
			t.Fatalf("server.Serve: %v", err)
		}
	}

	return processingv1.NewProcessingServiceClient(conn), stop
}
