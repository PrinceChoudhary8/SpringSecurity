package com.auth.main.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.auth.main.Entity.UserEntity;



@Repository
public interface UserRepository  extends JpaRepository<UserEntity, Long>{

  public Optional<UserEntity> findByEmail(String email);
  public Optional<UserEntity> findByEmailIgnoreCase(String email);
  
}
