package com.szakdolgozat.scheduler.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class FrontendRoutes implements WebMvcConfigurer {
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        for (String page : new String[]{"/timetable", "/cloudbalance", "/vehiclerouting"}) {
            registry.addViewController(page).setViewName("forward:/index.html");
            registry.addViewController(page + "/").setViewName("forward:/index.html");
        }
    }
}
