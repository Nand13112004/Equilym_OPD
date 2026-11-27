package com.opd.dto;

public class ConsultationRequest {
    private String bloodPressure;
    private Double temperatureC;
    private String notes;

    public String getBloodPressure() { return bloodPressure; }
    public void setBloodPressure(String bloodPressure) { this.bloodPressure = bloodPressure; }
    public Double getTemperatureC() { return temperatureC; }
    public void setTemperatureC(Double temperatureC) { this.temperatureC = temperatureC; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
