package com.auth.main.Controller;

import java.security.Principal;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.auth.main.Dto.ForgotPasswordDto;
import com.auth.main.Dto.UpdatePasswordDto;
import com.auth.main.Dto.UserRequestDto;
import com.auth.main.Dto.UserResponseDto;
import com.auth.main.Service.UserService;





@RestController
@RequestMapping("/auth")
public class UserController {

  @Autowired
 private UserService userService;


// create user
@PostMapping("/register")
public  ResponseEntity<UserResponseDto> saveuser( @RequestBody UserRequestDto userRequestDto){

  return ResponseEntity.status(HttpStatus.CREATED).body(userService.createUser(userRequestDto));



}





// getuser

@GetMapping("/users")
public ResponseEntity<List<UserResponseDto>> getAllUsers(){

  return ResponseEntity.ok(userService.getalluser());
}





// getuserby email


//


@GetMapping("/users/email/{emailid}")
public ResponseEntity<UserResponseDto> getuserByemailid(@PathVariable String emailid ){

  return ResponseEntity.ok(userService.getUserByEmail(emailid));
}

@GetMapping("/me")
public ResponseEntity<UserResponseDto> getcurrentuser(Principal principal){

  return ResponseEntity.ok(userService.getUserByEmail(principal.getName()));
}

@PutMapping("/update-password")
public ResponseEntity<String> updatePassword(@RequestBody UpdatePasswordDto updatePasswordDto, Principal principal) {
  try {
    userService.updatePassword(principal.getName(), updatePasswordDto);
    return ResponseEntity.ok("Password updated successfully");
  } catch (IllegalArgumentException ex) {
    return ResponseEntity.badRequest().body(ex.getMessage());
  }
}

@PutMapping("/forgot-password")
public ResponseEntity<String> forgotPassword(@RequestBody ForgotPasswordDto forgotPasswordDto) {
  try {
    userService.forgotPassword(forgotPasswordDto);
    return ResponseEntity.ok("Password reset successfully");
  } catch (UsernameNotFoundException ex) {
    return ResponseEntity.badRequest().body(ex.getMessage());
  }
}
  
}
