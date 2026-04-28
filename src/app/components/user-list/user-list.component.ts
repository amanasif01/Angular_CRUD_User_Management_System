import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit {
  users: User[] = [];
  selectedUser: User | null = null;
  editMode = false;
  
  // Form model for editing user
  editUser: User = {
    id: 0,
    name: '',
    email: ''
  };

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe(
      (data) => {
        this.users = data;
      },
      (error) => {
        console.error('Error fetching users', error);
      }
    );
  }

  selectUser(user: User): void {
    this.selectedUser = user;
  }

  startEdit(user: User): void {
    this.editMode = true;
    this.editUser = { ...user }; // Create a copy to avoid direct binding
  }

  cancelEdit(): void {
    this.editMode = false;
    this.editUser = {
      id: 0,
      name: '',
      email: ''
    };
  }

  updateUser(): void {
    if (!this.editUser) return;

    this.userService.updateUser(this.editUser).subscribe(
      (updatedUser) => {
        // Update the user in the local array
        const index = this.users.findIndex(u => u.id === updatedUser.id);
        if (index !== -1) {
          this.users[index] = updatedUser;
        }
        this.editMode = false;
        this.selectedUser = updatedUser;
      },
      (error) => {
        console.error('Error updating user', error);
      }
    );
  }

  deleteUser(id: number): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.deleteUser(id).subscribe(
        () => {
          // Remove user from the local array
          this.users = this.users.filter(user => user.id !== id);
          if (this.selectedUser && this.selectedUser.id === id) {
            this.selectedUser = null;
          }
        },
        (error) => {
          console.error('Error deleting user', error);
        }
      );
    }
  }
} 