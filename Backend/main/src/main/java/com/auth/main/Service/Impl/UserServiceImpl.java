package com.auth.main.Service.Impl;

import java.util.List;

import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.auth.main.Dto.ForgotPasswordDto;
import com.auth.main.Dto.UpdatePasswordDto;
import com.auth.main.Dto.UserRequestDto;
import com.auth.main.Dto.UserResponseDto;
import com.auth.main.Entity.UserEntity;
import com.auth.main.Repository.UserRepository;
import com.auth.main.Service.UserService;

@Service
public class UserServiceImpl implements UserService {

  @Autowired
  private UserRepository userRepository;
  
  
  @Autowired
  private PasswordEncoder passwordEncoder;

  @Override
  public UserResponseDto createUser(UserRequestDto userRequestDto) {

    UserEntity userEntity = UserEntity.builder()
                                      .fullName(userRequestDto.getFullName())
                                      .email(userRequestDto.getEmail())
                                      .Password(passwordEncoder.encode(userRequestDto.getPassword()))
                                      .build();
   
     UserEntity saveuser = userRepository.save(userEntity);

     return UserResponseDto.builder()
                            .fullName(saveuser.getFullName())
                            .email(saveuser.getEmail())
                            .build();
     

  }

  @Override
  public List<UserResponseDto> getalluser() {

      List<UserEntity> users = userRepository.findAll();

     return  users.stream().map(
        user -> new UserResponseDto(user.getFullName(), user.getEmail())
      ).collect(Collectors.toList());

  }

  @Override
  public UserResponseDto getUserByEmail(String email) {

  UserEntity users= userRepository.findByEmailIgnoreCase(email).orElseThrow(()-> new  UsernameNotFoundException("User not found "));

  return UserResponseDto.builder()
                        .fullName(users.getFullName())
                        .email(users.getEmail())
                        .build();

  }

  @Override
  public void updatePassword(String email, UpdatePasswordDto updatePasswordDto) {
    UserEntity user = userRepository.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new UsernameNotFoundException("User not found"));

    boolean isCurrentPasswordValid = passwordEncoder.matches(
        updatePasswordDto.getCurrentPassword(),
        user.getPassword()
    );

    if (!isCurrentPasswordValid) {
      throw new IllegalArgumentException("Current password is incorrect");
    }

    user.setPassword(passwordEncoder.encode(updatePasswordDto.getNewPassword()));
    userRepository.save(user);
  }

  @Override
  public void forgotPassword(ForgotPasswordDto forgotPasswordDto) {
    UserEntity user = userRepository.findByEmailIgnoreCase(forgotPasswordDto.getEmail())
        .orElseThrow(() -> new UsernameNotFoundException("User not found"));

    user.setPassword(passwordEncoder.encode(forgotPasswordDto.getNewPassword()));
    userRepository.save(user);
  }
}
