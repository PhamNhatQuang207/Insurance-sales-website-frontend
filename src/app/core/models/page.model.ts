export interface PageSection {
  title: string | null;
  content: string | null;
}

export interface StaticPage {
  pageName: string;
  mainImage: string | null;
  headerTitle: string | null;
  pageTitle: string | null;
  sections: PageSection[];
}
