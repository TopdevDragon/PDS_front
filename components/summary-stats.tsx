import { Card, CardContent } from "@/components/ui/card"

interface ValidationResult {
  totalItems: number
  discrepanciesFound: number
  validItems: number
  patientName: string
  processingTime: number
  priceDiscrepancies: number
  formulationIssues: number
  strengthErrors: number
  payerMismatches: number
  totalOvercharge: number
}

interface SummaryStatsProps {
  result: ValidationResult
}

export function SummaryStats({ result }: SummaryStatsProps) {
  const stats = [
    {
      value: result.priceDiscrepancies,
      label: "Price Discrepancies",
      sublabel: `$${result.totalOvercharge.toFixed(2)} Total Overcharge`,
      bgColor: "bg-red-100",
      textColor: "text-red-600",
    },
    {
      value: result.formulationIssues,
      label: "Formulation Issues",
      sublabel: "Billing Error",
      bgColor: "bg-green-100",
      textColor: "text-green-600",
    },
    {
      value: result.strengthErrors,
      label: "Strength Errors",
      sublabel: "Safety Concern",
      bgColor: "bg-yellow-100",
      textColor: "text-yellow-600",
    },
    {
      value: result.payerMismatches,
      label: "Payer Mismatches",
      sublabel: "Claims Review Needed",
      bgColor: "bg-blue-100",
      textColor: "text-blue-600",
    },
    {
      value: result.discrepanciesFound,
      label: "Total Issues",
      sublabel: "Requires Action",
      bgColor: "bg-purple-100",
      textColor: "text-purple-600",
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {stats.map((stat, index) => (
        <Card key={index} className={`${stat.bgColor} border-0`}>
          <CardContent className="p-6 text-center">
            <div className={`text-4xl font-bold ${stat.textColor} mb-2`}>{stat.value}</div>
            <div className="text-sm font-medium text-gray-700 mb-1">{stat.label}</div>
            <div className="text-xs text-gray-500">{stat.sublabel}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
