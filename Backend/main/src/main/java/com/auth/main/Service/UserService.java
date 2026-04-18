package com.auth.main.Service;

import java.util.List;

import com.auth.main.Dto.ForgotPasswordDto;
import com.auth.main.Dto.UpdatePasswordDto;
import com.auth.main.Dto.UserRequestDto;
import com.auth.main.Dto.UserResponseDto;

public interface UserService {

    UserResponseDto createUser(UserRequestDto userRequestDto);

    List<UserResponseDto> getalluser();

    UserResponseDto getUserByEmail(String email);

    void updatePassword(String email, UpdatePasswordDto updatePasswordDto);

    void forgotPassword(ForgotPasswordDto forgotPasswordDto);

    
  
}
