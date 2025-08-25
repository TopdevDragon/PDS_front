import type React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DollarSign, Paperclip, AlertTriangle, Users, TrendingUp } from "lucide-react"

interface Discrepancy {
  id: string
  drugName: string
  type: "unit_price" | "formulation" | "strength" | "payer"
  severity: "low" | "medium" | "high"
  description: string
  invoiceValue: string
  referenceValue: string
  overchargePercentage?: number
  overchargeAmount?: string
}

interface DiscrepancyTableProps {
  discrepancies: Discrepancy[]
}

export function DiscrepancyTable({ discrepancies }: DiscrepancyTableProps) {
  const unitPriceDiscrepancies = discrepancies.filter((d) => d.type === "unit_price")
  const formulationDiscrepancies = discrepancies.filter((d) => d.type === "formulation")
  const strengthDiscrepancies = discrepancies.filter((d) => d.type === "strength")
  const payerDiscrepancies = discrepancies.filter((d) => d.type === "payer")

  const DiscrepancySection = ({
    title,
    icon,
    discrepancies,
    bgColor,
    columns,
  }: {
    title: string
    icon: React.ReactNode
    discrepancies: Discrepancy[]
    bgColor: string
    columns: { key: string; label: string }[]
  }) => {
    if (discrepancies.length === 0) return null

    return (
      <Card className="border-0 shadow-sm">
        <div className={`${bgColor} px-6 py-4 rounded-t-lg`}>
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          </div>
        </div>
        <CardContent className="pt-0">
          <div className="bg-white rounded-b-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  {columns.map((col) => (
                    <TableHead key={col.key} className="font-semibold text-gray-700">
                      {col.label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {discrepancies.map((discrepancy, index) => (
                  <TableRow key={discrepancy.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <TableCell className="font-medium">{discrepancy.drugName}</TableCell>
                    {discrepancy.type === "unit_price" && (
                      <>
                        <TableCell className="text-blue-600 font-mono">{discrepancy.invoiceValue}</TableCell>
                        <TableCell className="text-green-600 font-mono">{discrepancy.referenceValue}</TableCell>
                        <TableCell className="text-red-600 font-mono flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          ~{discrepancy.overchargeAmount}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={`${
                              discrepancy.overchargePercentage && discrepancy.overchargePercentage > 20 
                                ? "bg-red-100 text-red-800" 
                                : "bg-blue-100 text-blue-800"
                            } hover:bg-opacity-80 rounded-full px-3 py-1`}
                          >
                            +{discrepancy.overchargePercentage}%
                          </Badge>
                        </TableCell>
                      </>
                    )}
                    {discrepancy.type === "formulation" && (
                      <>
                        <TableCell>
                          <Badge className="bg-red-100 text-red-800 hover:bg-red-200 rounded-full px-3 py-1">
                            {discrepancy.invoiceValue}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 rounded-full px-3 py-1">
                            {discrepancy.referenceValue}
                          </Badge>
                        </TableCell>
                      </>
                    )}
                    {discrepancy.type === "strength" && (
                      <>
                        <TableCell>
                          <Badge className="bg-red-100 text-red-800 hover:bg-red-200 rounded-full px-3 py-1">
                            {discrepancy.invoiceValue}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 rounded-full px-3 py-1">
                            {discrepancy.referenceValue}
                          </Badge>
                        </TableCell>
                      </>
                    )}
                    {discrepancy.type === "payer" && (
                      <>
                        <TableCell>
                          <Badge className="bg-red-100 text-red-800 hover:bg-red-200 rounded-full px-3 py-1">
                            {discrepancy.invoiceValue}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 rounded-full px-3 py-1">
                            {discrepancy.referenceValue}
                          </Badge>
                        </TableCell>
                      </>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <DiscrepancySection
        title="$ Unit Price Discrepancy Analysis"
        icon={<DollarSign className="w-5 h-5 text-red-700" />}
        discrepancies={unitPriceDiscrepancies}
        bgColor="bg-red-50"
        columns={[
          { key: "drug", label: "Drug Name" },
          { key: "recorded", label: "Recorded Price" },
          { key: "expected", label: "Expected Price" },
          { key: "overcharge", label: "Est. Overcharge" },
          { key: "percentage", label: "% Discrepancy" },
        ]}
      />

      <DiscrepancySection
        title="Formulation Discrepancy Analysis"
        icon={<Paperclip className="w-5 h-5 text-green-700" />}
        discrepancies={formulationDiscrepancies}
        bgColor="bg-green-50"
        columns={[
          { key: "drug", label: "Drug Name" },
          { key: "recorded", label: "Recorded Formulation" },
          { key: "expected", label: "Expected Formulation" },
        ]}
      />

      <DiscrepancySection
        title="Strength Discrepancy Analysis"
        icon={<AlertTriangle className="w-5 h-5 text-yellow-700" />}
        discrepancies={strengthDiscrepancies}
        bgColor="bg-yellow-50"
        columns={[
          { key: "drug", label: "Drug Name" },
          { key: "recorded", label: "Recorded Strength" },
          { key: "expected", label: "Expected Strength" },
        ]}
      />

      <DiscrepancySection
        title="Payer Discrepancy Analysis"
        icon={<Users className="w-5 h-5 text-blue-700" />}
        discrepancies={payerDiscrepancies}
        bgColor="bg-blue-50"
        columns={[
          { key: "drug", label: "Drug Name" },
          { key: "recorded", label: "Recorded Payer" },
          { key: "expected", label: "Expected Payer" },
        ]}
      />
    </div>
  )
}
