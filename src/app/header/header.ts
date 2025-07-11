import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../service/category.service';
import { CategoryHeader } from '../interface/category-header';
@Component({
  selector: 'app-header',
  imports: [RouterModule, CommonModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class Header implements OnInit{
  personalCategories: CategoryHeader[] = [];
  businessCategories: CategoryHeader[] = [];

  constructor(private categoryService: CategoryService) { }
  ngOnInit(): void {
    this.categoryService.getPersonalCategories().subscribe({
      next: (data) => {
        this.personalCategories = data;
        console.log('Dữ liệu cá nhân đã tải:', this.personalCategories);
      },
      error: (err) => {
        console.error('Lỗi khi tải dữ liệu cá nhân:', err);
      }
    });

    this.categoryService.getBusinessCategories().subscribe({
      next: (data) => {
        this.businessCategories = data;
        console.log('Dữ liệu doanh nghiệp đã tải:', this.businessCategories);
      },
      error: (err) => {
        console.error('Lỗi khi tải dữ liệu doanh nghiệp:', err);
      }
    });
  }
  
}
