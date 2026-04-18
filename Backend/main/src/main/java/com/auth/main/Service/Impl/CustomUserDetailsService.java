package com.auth.main.Service.Impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.auth.main.Entity.UserEntity;
import com.auth.main.Repository.UserRepository;

@Service
public class CustomUserDetailsService implements UserDetailsService {


  @Autowired
    private UserRepository userRepository;

  @Override
  public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    
    
     UserEntity users= userRepository.findByEmailIgnoreCase(username).orElseThrow(()-> new UsernameNotFoundException("user name not found"));

     
    return new org.springframework.security.core.userdetails.User(
      users.getEmail(),
      users.getPassword(),
       List.of(new SimpleGrantedAuthority("ROLE_USER"))
    );
     
                      




    
  }
  
}
