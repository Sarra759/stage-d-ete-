import { Pipe, PipeTransform } from '@angular/core';
import { marked } from 'marked';

@Pipe({
  name: 'markdown'
})
export class MarkdownPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    // 🔹 convertit le markdown en HTML de manière synchrone
    return marked.parse(value) as string;
  }
}
