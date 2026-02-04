package com.visteon.visteonapp.services;


import com.visteon.visteonapp.dto.ActiveUsersStatsDTO;
import com.visteon.visteonapp.dto.LoginRequest;
import com.visteon.visteonapp.dto.LoginResponse;
import jakarta.validation.Valid;

public interface IUserService {
    public LoginResponse login(@Valid LoginRequest request);

    ActiveUsersStatsDTO getActiveUsersStats(int hours);

}
