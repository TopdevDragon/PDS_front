"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { FileUpload } from "@/components/file-upload"
import { DiscrepancyTable } from "@/components/discrepancy-table"
import { SummaryStats } from "@/components/summary-stats"
import { Upload, FileText, AlertTriangle, CheckCircle } from "lucide-react"
import { PharmacyService, ValidationResult } from "@/lib/pharmacy-service"

export function PharmacyDashboard() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true)
    setUploadProgress(0)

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
      // Parse the Excel file
      const invoiceData = await PharmacyService.parseExcelFile(file)
      
      // Validate the invoice against reference data
      const result = await PharmacyService.validateInvoice(invoiceData)

      setUploadProgress(100)
      setValidationResult(result)
    } catch (error) {
      console.error("Processing failed:", error)
    } finally {
      setIsProcessing(false)
      clearInterval(progressInterval)
    }
  }

  const resetDashboard = () => {
    setValidationResult(null)
    setUploadProgress(0)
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

      {/* Processing State */}
      {isProcessing && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <span className="text-sm text-muted-foreground">Processing invoice...</span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Section */}
      {validationResult && (
        <div className="space-y-6">
          {/* Status Alert */}
          <Alert className={validationResult.discrepanciesFound > 0 ? "border-destructive" : "border-chart-2"}>
            <div className="flex items-center gap-2">
              {validationResult.discrepanciesFound > 0 ? (
                <AlertTriangle className="h-4 w-4 text-destructive" />
              ) : (
                <CheckCircle className="h-4 w-4 text-chart-2" />
              )}
              <AlertDescription>
                {validationResult.discrepanciesFound > 0
                  ? `${validationResult.discrepanciesFound} discrepancies found in invoice for ${validationResult.patientName}`
                  : `All items validated successfully for ${validationResult.patientName}`}
              </AlertDescription>
            </div>
          </Alert>

          <DiscrepancyTable discrepancies={validationResult.discrepancies} />

          <SummaryStats result={validationResult} />
        </div>
      )}
    </div>
  )
}
