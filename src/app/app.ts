import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { BlogService } from './services/blog.service';
import { Post, User, Comment } from './models/blog.interface';
import { PostForm } from './models/components/post-form/post-form';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, PostForm, SlicePipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  blogService = inject(BlogService);

  posts: Post[] = [];
  users: User[] = [];
  selectedPost: Post | null = null;
  selectedAuthor: User | null = null;
  comments: Comment[] = [];

  isLoading: boolean = true;
  searchTerm: string = '';
  selectedUserId: number | string = 'all';

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData() {
    this.isLoading = true;

    this.blogService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
      },
      error: (err) => console.error('Error fetching users:', err),
    });

    this.blogService.getPosts().subscribe({
      next: (data) => {
        this.posts = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching posts:', err);
        this.isLoading = false;
      },
    });
  }

  onPostCreated(newPostData: Partial<Post>) {
    const post: Post = {
      id: Date.now(),
      title: newPostData.title || '',
      body: newPostData.body || '',
      userId: Number(newPostData.userId) || 1,
    };

    this.posts = [post, ...this.posts];
  }

  deletePost(id: number) {
    this.posts = this.posts.filter((p) => p.id !== id);
    if (this.selectedPost?.id === id) {
      this.closeDetails();
    }
  }

  viewDetails(post: Post) {
    this.selectedPost = post;
    this.selectedAuthor = this.users.find((u) => u.id === post.userId) || null;
    this.comments = [];

    this.blogService.getComments(post.id).subscribe({
      next: (comments) => {
        this.comments = comments;
      },
      error: (err) => console.error('Error fetching comments:', err),
    });
  }

  closeDetails() {
    this.selectedPost = null;
    this.selectedAuthor = null;
    this.comments = [];
  }

  get filteredPosts(): Post[] {
    return this.posts.filter((post) => {
      const matchesSearch = post.title.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesUser =
        this.selectedUserId === 'all' || post.userId === Number(this.selectedUserId);
      return matchesSearch && matchesUser;
    });
  }
}