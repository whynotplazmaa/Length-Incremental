class FormattedDecimal extends Decimal {
    toString() {
        return formatSize(this)
    }
}