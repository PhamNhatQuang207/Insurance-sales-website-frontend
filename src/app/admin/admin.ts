import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Section {
  title: string;
  content: string;
}

interface StaticPage {
  pageName: string;
  mainImage: string;
  headerTitle: string;
  pageTitle: string;
  sections: Section[];
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css']
})
export class Admin implements OnInit {
  staticPages: StaticPage[] = [];
  selectedPage: StaticPage | null = null;
  isEditing = false;
  expandedSections: { [key: string]: boolean } = {};

  // Mock data - this will be replaced with backend service later
  mockData: StaticPage[] = [
    {
      "pageName": "tro-thanh-dai-ly",
      "mainImage": "https://mybicuat.sunteco.cloud/assets/images/backgrounds/agency.png",
      "headerTitle": "ĐỒNG HÀNH VÀ PHÁT TRIỂN CÙNG BIC",
      "pageTitle": "ĐỒNG HÀNH VÀ PHÁT TRIỂN CÙNG BIC",
      "sections": [
        {
          "title": "Lý do trở thành Đại lý bảo hiểm của BIC",
          "content": "<h3>Tự do</h3><h3>Thu thập không giới hạn</h3><h3>Đào tạo miễn phí</h3><h3>Hỗ trợ cộng đồng</h3>"
        },
        {
          "title": "Điều kiện để trở thành đại lý BIC",
          "content": "<h3>Luật kinh doanh bảo hiểm Việt Nam cũng quy định về điều kiện hoạt động của đại lý bảo hiểm phi nhân thọ như sau: </h3><p>- Là công dân Việt Nam thường trú tại Việt Nam.</p><p>- Từ đủ 18 tuổi trở lên, có năng lực hành vi dân sự đầy đủ.</p><p>- Có chứng chỉ đào tạo đại lý bảo hiểm do doanh nghiệp bảo hiểm hoặc Hiệp hội bảo hiểm Việt Nam cấp.</p>"
        }
      ]
    },
    {
      "pageName": "ve-bic",
      "mainImage": "https://mybicuat.sunteco.cloud/assets/images/backgrounds/bic.png",
      "headerTitle": "VỀ BIC",
      "pageTitle": "Tổng Công ty Cổ phần Bảo hiểm Ngân hàng Đầu tư và Phát triển Việt Nam (BIC)",
      "sections": [
        {
          "title": "",
          "content": "<p>Ra đời trên cơ sở chiến lược thành lập Tập đoàn tài chính mang thương hiệu BIDV thông qua việc BIDV mua lại phần vốn góp của Tập đoàn Bảo hiểm Quốc tế QBE (Australia) trong Liên doanh Bảo hiểm Việt Úc (là doanh nghiệp có vốn đầu tư nước ngoài, được thành lập và hoạt động tại Việt Nam từ năm 1999) và chính thức đi vào hoạt động với tên gọi mới (BIC) kể từ ngày 01/01/2006.</p>"
        }
      ]
    }
  ];

  constructor() { }

  ngOnInit(): void {
    // Load static pages data - will be replaced with API call later
    this.staticPages = [...this.mockData];
  }

  selectPage(page: StaticPage): void {
    this.selectedPage = { ...page };
    this.isEditing = false;
  }

  startEdit(): void {
    this.isEditing = true;
  }

  cancelEdit(): void {
    this.isEditing = false;
    // Reset selected page to original data
    if (this.selectedPage) {
      const originalPage = this.staticPages.find(p => p.pageName === this.selectedPage!.pageName);
      if (originalPage) {
        this.selectedPage = { ...originalPage };
      }
    }
  }

  saveChanges(): void {
    if (this.selectedPage) {
      // Find and update the page in staticPages array
      const index = this.staticPages.findIndex(p => p.pageName === this.selectedPage!.pageName);
      if (index !== -1) {
        this.staticPages[index] = { ...this.selectedPage };
      }
      this.isEditing = false;
      
      // TODO: Send changes to backend
      console.log('Saving changes for page:', this.selectedPage.pageName);
    }
  }

  addSection(): void {
    if (this.selectedPage) {
      this.selectedPage.sections.push({
        title: '',
        content: ''
      });
    }
  }

  removeSection(index: number): void {
    if (this.selectedPage && this.selectedPage.sections.length > 1) {
      this.selectedPage.sections.splice(index, 1);
    }
  }

  toggleSection(sectionIndex: number): void {
    const key = `${this.selectedPage?.pageName}_${sectionIndex}`;
    this.expandedSections[key] = !this.expandedSections[key];
  }

  isSectionExpanded(sectionIndex: number): boolean {
    const key = `${this.selectedPage?.pageName}_${sectionIndex}`;
    return this.expandedSections[key] || false;
  }

  previewContent(content: string): string {
    // Remove HTML tags for preview
    return content.replace(/<[^>]*>/g, '').substring(0, 100) + (content.length > 100 ? '...' : '');
  }
}
