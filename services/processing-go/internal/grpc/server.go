package grpc

import (
	"context"
	"strings"
	"unicode/utf8"

	processingv1 "github.com/hltav/rt-sports-manager/services/processing-go/gen/go/processing/v1"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

const (
	serviceName   = "processing-go"
	maxTextLength = 4096
)

type Server struct {
	processingv1.UnimplementedProcessingServiceServer
	version string
}

func NewServer(version string) *Server {
	if version == "" {
		version = "dev"
	}
	return &Server{version: version}
}

func (s *Server) Check(ctx context.Context, req *processingv1.CheckRequest) (*processingv1.CheckResponse, error) {
	if err := ctx.Err(); err != nil {
		return nil, status.FromContextError(err).Err()
	}

	return &processingv1.CheckResponse{
		Status:  "SERVING",
		Service: serviceName,
		Version: s.version,
	}, nil
}

func (s *Server) NormalizeText(ctx context.Context, req *processingv1.NormalizeTextRequest) (*processingv1.NormalizeTextResponse, error) {
	if err := ctx.Err(); err != nil {
		return nil, status.FromContextError(err).Err()
	}
	if req == nil {
		return nil, status.Error(codes.InvalidArgument, "request is required")
	}
	if req.Text == "" {
		return nil, status.Error(codes.InvalidArgument, "text is required")
	}
	if len(req.Text) > maxTextLength {
		return nil, status.Errorf(codes.InvalidArgument, "text must be at most %d bytes", maxTextLength)
	}

	normalized := NormalizeText(req.Text)
	if normalized == "" {
		return nil, status.Error(codes.InvalidArgument, "text must contain non-whitespace characters")
	}

	if err := ctx.Err(); err != nil {
		return nil, status.FromContextError(err).Err()
	}

	return &processingv1.NormalizeTextResponse{
		NormalizedText: normalized,
		WordCount:      int32(len(strings.Fields(normalized))),
		RuneCount:      int32(utf8.RuneCountInString(normalized)),
	}, nil
}

func NormalizeText(input string) string {
	return strings.ToLower(strings.Join(strings.Fields(input), " "))
}
