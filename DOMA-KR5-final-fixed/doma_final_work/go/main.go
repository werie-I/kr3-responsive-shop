package main

import (
	"math"
	"strings"
	"syscall/js"
)

// CalculatePromoDiscount проверяет промокод и возвращает скидку 10%.
func CalculatePromoDiscount(subtotal float64, promoCode string) float64 {
	if subtotal <= 0 || strings.ToUpper(strings.TrimSpace(promoCode)) != "DOMA10" {
		return 0
	}
	return math.Round(subtotal*10) / 100
}

// CalculateFinalTotal вычитает скидку из суммы заказа.
func CalculateFinalTotal(subtotal float64, discount float64) float64 {
	return math.Max(0, subtotal-discount)
}

// main передаёт Go-функции в JavaScript через объект window.DomaGo.
func main() {
	api := js.Global().Get("Object").New()
	api.Set("calculatePromoDiscount", js.FuncOf(func(this js.Value, args []js.Value) any {
		if len(args) < 2 {
			return 0
		}
		return CalculatePromoDiscount(args[0].Float(), args[1].String())
	}))
	api.Set("calculateFinalTotal", js.FuncOf(func(this js.Value, args []js.Value) any {
		if len(args) < 2 {
			return 0
		}
		return CalculateFinalTotal(args[0].Float(), args[1].Float())
	}))
	js.Global().Set("DomaGo", api)
	select {}
}
