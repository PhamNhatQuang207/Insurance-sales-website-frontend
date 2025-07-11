import { SafeHtml } from "@angular/platform-browser";
export interface Section {
  title: string | null;
  content: string | SafeHtml | null;
}

export interface StaticPage {
    pageName: string | null;
    mainImage: string | null;
    headerTitle: string | null;
    pageTitle: string | null;
    sections: Section[];
}