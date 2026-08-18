import { Component, EventEmitter, inject, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Post } from '../../blog.interface';
@Component({
  selector: 'app-post-form',
  imports: [ReactiveFormsModule],
  templateUrl: './post-form.html',
  styleUrl: './post-form.css',
})
export class PostForm {
  @Output() postCreated = new EventEmitter<Partial<Post>>();

  fb = inject(FormBuilder);

  postForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    body: ['', [Validators.required, Validators.minLength(20)]],
  });

  onSubmit() {
    if (this.postForm.valid) {
      const newPost: Partial<Post> = {
        title: this.postForm.value.title || '',
        body: this.postForm.value.body || '',
        userId: 1,
      };

      this.postCreated.emit(newPost);
      this.postForm.reset();
    }
  }
}