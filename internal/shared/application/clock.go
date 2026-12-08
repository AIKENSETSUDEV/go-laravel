package application

import (
	"context"
	"time"
)

type Clock interface {
	Now(context.Context) time.Time
}
