"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FileUpload } from "@/components/file-upload"
import { DiscrepancyTable } from "@/components/discrepancy-table"
import { SummaryStats } from "@/components/summary-stats"
import { Upload, FileText, AlertTriangle, CheckCircle } from "lucide-react"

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

interface ValidationResult {
  totalItems: number
  discrepanciesFound: number
  validItems: number
  discrepancies: Discrepancy[]
  patientName: string
  processingTime: number
  priceDiscrepancies: number
  formulationIssues: number
  strengthErrors: number
  payerMismatches: number
  totalOvercharge: number
  apiError?: string | null
}

export function PharmacyDashboard() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true)
    setUploadProgress(0)
    setError(null)

    // Simulate file processing with progress updates
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 200)

    try {
      // Create FormData for file upload
      const formData = new FormData()
      formData.append('file', file)

      // Send file to backend API
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/invoice/validate`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to process invoice')
      }

      const result: ValidationResult = (await response.json()).data

      setUploadProgress(100)
      setValidationResult(result)
    } catch (error) {
      console.error("Processing failed:", error)
      setError(error instanceof Error ? error.message : 'Failed to process invoice')
    } finally {
      setIsProcessing(false)
      clearInterval(progressInterval)
    }
  }

  const resetDashboard = () => {
    setValidationResult(null)
    setUploadProgress(0)
    setError(null)
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Drug Discrepancy Analysis</h1>
          <p className="text-muted-foreground mt-1">
            Upload and validate pharmacy invoices against reference pricing data
          </p>
        </div>
        {validationResult && (
          <Button variant="outline" onClick={resetDashboard}>
            <Upload className="w-4 h-4 mr-2" />
            New Upload
          </Button>
        )}
      </div>

      {/* Upload Section */}
      {!validationResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Upload Invoice
            </CardTitle>
            <CardDescription>
              Select an Excel file containing pharmacy invoice data for validation.
              <a
                href="/sample-pharmacy-invoice.xlsx"
                download
                className="text-primary hover:underline ml-1"
              >
                Download sample file
              </a>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUpload onFileSelect={handleFileUpload} isProcessing={isProcessing} progress={uploadProgress} />
          </CardContent>
        </Card>
      )}

      {/* Error Alert */}
      {error && (
        <Alert className="border-destructive">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* API Error Alert */}
      {validationResult?.apiError && (
        <Alert className="border-orange-300 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertDescription>
            <div className="space-y-2">
              <div className="font-medium text-orange-800">Reference Data Unavailable</div>
              <div className="text-orange-700">{validationResult.apiError}</div>
              <div className="text-sm text-orange-600">
                Invoice data was parsed successfully, but detailed validation could not be performed due to reference data unavailability.
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Results Section */}
      {validationResult && (
        <div className="space-y-6">
          {/* Enhanced Status Alert */}
          <Alert className={`p-6 rounded-xl shadow-lg border-2 transition-all duration-200 hover:shadow-xl ${
            validationResult.apiError 
              ? "border-orange-300 bg-gradient-to-r from-orange-50 to-orange-100"
              : validationResult.discrepanciesFound > 0
                ? "border-red-300 bg-gradient-to-r from-red-50 to-red-100"
                : "border-green-300 bg-gradient-to-r from-green-50 to-green-100"
            }`}>
            <div className="flex items-center gap-4">
              <div className={`h-12 w-12 rounded-full flex items-center justify-center shadow-md flex-shrink-0 ${
                validationResult.apiError
                  ? 'bg-orange-100'
                  : validationResult.discrepanciesFound > 0
                    ? 'bg-red-100'
                    : 'bg-green-100'
                }`}>
                {validationResult.apiError ? (
                  <AlertTriangle className="h-6 w-6 text-orange-600" />
                ) : validationResult.discrepanciesFound > 0 ? (
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                ) : (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                )}
              </div>
              <div className="flex-1">
                <div className={`text-lg font-medium text-nowrap ${
                  validationResult.apiError 
                    ? 'text-orange-800' 
                    : validationResult.discrepanciesFound > 0 ? 'text-red-800' : 'text-green-800'
                  }`}>
                  {validationResult.apiError
                    ? `Invoice parsed successfully (${validationResult.totalItems} items) - Reference data unavailable`
                    : validationResult.discrepanciesFound > 0
                      ? `${validationResult.discrepanciesFound} discrepancies found in invoice for ${validationResult.patientName}`
                      : `All items validated successfully for ${validationResult.patientName}`}
                </div>
              </div>
            </div>
          </Alert>

          <DiscrepancyTable discrepancies={validationResult.discrepancies} />

          <SummaryStats result={validationResult} />
        </div>
      )}
    </div>
  )
}
