import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../service/category.service';
import { CategoryHeader } from '../interface/category-header';
import { Auth } from '../auth/auth';

@Component({
  selector: 'app-header',
  imports: [RouterModule, CommonModule, Auth],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class Header implements OnInit{
  showAuthPopup = false;
  personalCategories: CategoryHeader[] = [];
  businessCategories: CategoryHeader[] = [];

  constructor(private categoryService: CategoryService) { }
  ngOnInit(): void {
    this.categoryService.getPersonalCategories().subscribe({
      next: (data) => {
        this.personalCategories = data;
      },
      error: (err) => {
        console.error('Lỗi khi tải dữ liệu cá nhân:', err);
      }
    });

    this.categoryService.getBusinessCategories().subscribe({
      next: (data) => {
        this.businessCategories = data;
      },
      error: (err) => {
        console.error('Lỗi khi tải dữ liệu doanh nghiệp:', err);
      }
    });
  }
  
}
