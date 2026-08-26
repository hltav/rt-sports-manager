FROM golang:1.26-alpine AS build

WORKDIR /src

COPY services/processing-go/go.mod services/processing-go/go.sum ./
RUN go mod download

COPY services/processing-go ./
RUN go build -o /out/processing-go ./cmd/processing-go

FROM alpine:3.22

RUN adduser -D -H -u 10001 processing
USER processing

COPY --from=build /out/processing-go /usr/local/bin/processing-go

EXPOSE 50051

ENTRYPOINT ["processing-go"]
