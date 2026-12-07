package main

import "fmt"

// CalculateDiscount возвращает размер скидки в рублях.
func CalculateDiscount(price float64, discountPercent float64) float64 {
	return price * discountPercent / 100
}

// CalculateFinalPrice возвращает итоговую цену товара после скидки.
func CalculateFinalPrice(price float64, discountPercent float64) float64 {
	discount := CalculateDiscount(price, discountPercent)
	return price - discount
}

func main() {
	price := 2490.0
	discountPercent := 10.0

	fmt.Printf("Размер скидки: %.2f руб.\n", CalculateDiscount(price, discountPercent))
	fmt.Printf("Цена со скидкой: %.2f руб.\n", CalculateFinalPrice(price, discountPercent))
}
