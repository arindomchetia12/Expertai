import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

def analyze_wind_data(file_path):
    # 1. Load Wind Data
    print(f"Loading data from {file_path}...")
    try:
        df = pd.read_excel(file_path)
    except Exception as e:
        print(f"Error loading Excel file: {e}")
        print("Please ensure the file path is correct and the file is a valid Excel format.")
        return

    # 2. Clean and Prepare Data
    print("Cleaning and preparing data...")
    # Assuming the first three columns correspond to the requested fields.
    # If the file has irregular headers, this forces selection and standardizes naming.
    df = df.iloc[:, :3] 
    df.columns = ['Sl. No.', 'Wind Speed (m/s)', 'Wind direction']
    
    # Force convert to numeric, coercing any irregular text (like 'N/A' or headers found mid-file) to NaN
    df['Sl. No.'] = pd.to_numeric(df['Sl. No.'], errors='coerce')
    df['Wind Speed (m/s)'] = pd.to_numeric(df['Wind Speed (m/s)'], errors='coerce')
    df['Wind direction'] = pd.to_numeric(df['Wind direction'], errors='coerce')
    
    # Drop rows that don't have valid wind speed data and reset the index
    df = df.dropna(subset=['Wind Speed (m/s)'])
    df = df.reset_index(drop=True)
    
    # 3. Calculate Mean and Standard Deviation
    mean_ws = df['Wind Speed (m/s)'].mean()
    std_ws = df['Wind Speed (m/s)'].std()
    
    print("\n--- Descriptive Statistics ---")
    print(f"Mean Wind Speed: {mean_ws:.2f} m/s")
    print(f"Standard Deviation: {std_ws:.2f} m/s")
    
    # 4. Plot Time Distribution of Wind Speeds
    print("\nGenerating Time Distribution plot...")
    plt.figure(figsize=(12, 5))
    plt.plot(df['Sl. No.'], df['Wind Speed (m/s)'], color='teal', linewidth=0.8)
    plt.title('Time Distribution of Wind Speeds')
    plt.xlabel('Sl. No. (Time Proxy)')
    plt.ylabel('Wind Speed (m/s)')
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.savefig('wind_speed_time_series.png')
    plt.show()
    
    # 5. Develop Frequency Distribution
    # We will bin the data into 1 m/s intervals
    max_ws = np.ceil(df['Wind Speed (m/s)'].max())
    bins = np.arange(0, max_ws + 1, 1)
    
    df['Speed Bin'] = pd.cut(df['Wind Speed (m/s)'], bins=bins, right=False)
    freq_dist = df['Speed Bin'].value_counts().sort_index()
    
    # 6. Determine Probability Density Function (PDF)
    total_count = len(df)
    bin_width = 1 
    pdf = freq_dist / (total_count * bin_width)
    
    # 7. Plot PDF and Interpret Distribution
    print("Generating PDF distribution plot...")
    plt.figure(figsize=(10, 6))
    
    bin_centers = bins[:-1] + bin_width / 2
    plt.bar(bin_centers, pdf.values, width=bin_width, color='skyblue', edgecolor='black', alpha=0.7, label='Binned PDF')
    
    # Add Kernel Density Estimate to show smoothed distribution curve
    sns.kdeplot(df['Wind Speed (m/s)'], color='red', linewidth=2, label='KDE (Smoothed)')
    
    plt.title('Probability Density Function (PDF) of Wind Speeds')
    plt.xlabel('Wind Speed (m/s)')
    plt.ylabel('Probability Density')
    plt.legend()
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.savefig('wind_speed_pdf.png')
    plt.show()
    
    # 8. Final Task: Summarize Key Findings
    skewness = df['Wind Speed (m/s)'].skew()
    skew_direction = "right-skewed" if skewness > 0 else "left-skewed"
    
    print("\n--- Final Summary of Key Findings ---")
    print(f"1. Central Tendency: The mean wind speed across the observed period is {mean_ws:.2f} m/s.")
    print(f"2. Variability: The standard deviation is {std_ws:.2f} m/s, indicating the typical fluctuation of wind speeds around the mean.")
    print(f"3. Distribution Nature: The PDF reveals a {skew_direction} distribution (Skewness: {skewness:.2f}).")
    print("   This asymmetric shape is characteristic of wind speed data, which often models closely to a Weibull distribution.")
    print("   It indicates that lower-to-medium wind speeds occur frequently, while extreme high wind speeds are rare but pull the mean upwards.")
    print("4. Energy Implications: Understanding this probability density helps in assessing the site's wind energy potential and selecting an optimal wind turbine model.")

if __name__ == "__main__":
    # IMPORTANT: Specify your Excel file path here
    file_path = "your_wind_data_file.xlsx"
    analyze_wind_data(file_path)
