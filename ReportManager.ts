import { ReportAdapter } from "./ReportAdapter";
import { JsonReportAdapter } from "./JsonReportAdapter";
import { CsvReportAdapter } from "./CsvReportAdapter";
import { XmlReportAdapter } from "./XmlReportAdapter";
import { AnalyzerFacade } from "./AnalyzerFacade";
import * as fs from "fs";
import * as path from "path";

export class ReportManager {
  private static readonly REPORTS_DIR = "reports";
  private adapter: ReportAdapter;
  private fileExtension: string;
  private facade: AnalyzerFacade;

  constructor(format: string = "json") {
    this.initReportsDirectory();
    [this.adapter, this.fileExtension] = this.getAdapter(format);
    this.facade = new AnalyzerFacade(this.adapter);
  }

  generateReport(targetPath: string): void {
    try {
      const reportContent = this.facade.generateReport(targetPath);
      const filePath = this.buildReportPath();
      fs.writeFileSync(filePath, reportContent, "utf8");
      console.log(`Report generated successfully: ${filePath}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Failed to generate report: ${message}`);
    }
  }

  private initReportsDirectory(): void {
    if (!fs.existsSync(ReportManager.REPORTS_DIR)) {
      fs.mkdirSync(ReportManager.REPORTS_DIR, { recursive: true });
    }
  }

  private getAdapter(format: string): [ReportAdapter, string] {
    switch (format.toLowerCase()) {
      case "json":
        return [new JsonReportAdapter(), "json"];
      case "csv":
        return [new CsvReportAdapter(), "csv"];
      case "xml":
        return [new XmlReportAdapter(), "xml"];
      default:
        throw new Error(
          `Unsupported format: ${format}. Use 'json', 'csv', or 'xml'.`
        );
    }
  }

  private buildReportPath(): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `report-${timestamp}.${this.fileExtension}`;
    return path.join(ReportManager.REPORTS_DIR, fileName);
  }
}
