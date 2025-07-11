import { ChangeDetectorRef, Component,inject,OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule,ActivatedRoute } from '@angular/router';
import { StaticPage,Section } from '../interface/static-page';
import { PageService } from '../service/page.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
@Component({
  selector: 'app-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './page.html',
  styleUrl: './page.css'
})
export class Page implements OnInit {
  pageData: StaticPage | null = null;
  loading = true;
  private cdr = inject(ChangeDetectorRef);
  constructor(
    private route: ActivatedRoute,
    private pageService: PageService,
    private sanitizer: DomSanitizer
  ) { }
  
  // Helper method to determine if content is safe to display
  isSafeContent(content: any): boolean {
    return content !== undefined && content !== null;
  }
  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.loading = true;
      const pageName = params.get('pageName');
      if (pageName) {
        this.pageService.getPageContent(pageName).subscribe({
          next: (data: StaticPage) => {
            console.log('Raw API response:', data);
            
            // Deep clone the data to avoid modifying the original object reference
            this.pageData = JSON.parse(JSON.stringify(data));
            this.cdr.detectChanges(); 
            // Make sure we have sections before processing
            if (this.pageData && this.pageData.sections && Array.isArray(this.pageData.sections)) {
              this.pageData.sections.forEach(section => {
                // Process the content based on its type
                if (section.content) {
                  // We'll handle all content types uniformly
                  if (typeof section.content === 'string') {
                    // If it's a string, sanitize it as HTML
                    section.content = this.sanitizer.bypassSecurityTrustHtml(section.content);
                    this.cdr.detectChanges(); 
                  } else if (typeof section.content === 'object') {
                    // Convert any object to string and display it
                    try {
                      const jsonStr = JSON.stringify(section.content, null, 2);
                      section.content = this.sanitizer.bypassSecurityTrustHtml(`<pre>${jsonStr}</pre>`);
                      this.cdr.detectChanges(); 
                    } catch (e) {
                      console.error('Error processing content:', e);
                      section.content = this.sanitizer.bypassSecurityTrustHtml('<p>Unable to display content</p>');
                    }
                  }
                }
              });
            } else {
              console.error('Missing or invalid sections in page data:', data);
            }
            
            this.loading = false;
            console.log('Processed page data:', this.pageData);
          },
          error: (err) => {
            console.error('Error loading page content:', err);
            this.loading = false;
          }
        });
      }
    });
  }
}
