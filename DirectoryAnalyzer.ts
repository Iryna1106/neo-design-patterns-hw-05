import * as fs from "fs";
import * as path from "path";
import { DirectoryReport } from "./DirectoryReport";

export class DirectoryAnalyzer {
  analyze(dirPath: string): DirectoryReport {
    const report: DirectoryReport = {
      files: 0,
      directories: 0,
      totalSize: 0,
      extensions: {},
    };

    if (!fs.existsSync(dirPath)) {
      throw new Error(`Directory does not exist: ${dirPath}`);
    }

    const rootStats = fs.statSync(dirPath);
    if (!rootStats.isDirectory()) {
      throw new Error(`Path is not a directory: ${dirPath}`);
    }

    this.walk(dirPath, report);
    return report;
  }

  private walk(currentPath: string, report: DirectoryReport): void {
    const entries = fs.readdirSync(currentPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);

      if (entry.isDirectory()) {
        report.directories += 1;
        this.walk(fullPath, report);
      } else if (entry.isFile()) {
        report.files += 1;
        const stats = fs.statSync(fullPath);
        report.totalSize += stats.size;

        const ext = path.extname(entry.name);
        if (ext) {
          report.extensions[ext] = (report.extensions[ext] || 0) + 1;
        }
      }
    }
  }
}
