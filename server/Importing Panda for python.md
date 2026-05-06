**Importing Panda for python**

&#x20;

import pandas as pd 

df= pd.read\_excel("/content/Wind Data Site A.xlsx")

&#x20;print(df.head())

&#x20;print(df.columns) 

&#x20;  Unnamed: 0  Unnamed: 1        Unnamed: 2      Unnamed: 3

0         NaN      SITE A               NaN             NaN

1         NaN  MAST @ 80m               NaN             NaN

2         NaN     Sl. No.  Wind Speed (m/s)  Wind direction

3         NaN           1               8.6              59

4         NaN           2               8.2              56

Index(\['Unnamed: 0', 'Unnamed: 1', 'Unnamed: 2', 'Unnamed: 3'], dtype='object')





**Calculate the mean Wind speed**



**import pandas as pd**



**# Identify the correct column for wind speed, which is 'Unnamed: 2'.**

**# The actual numeric data starts from row index 3.**

**# Convert the selected data to numeric, coercing any non-numeric values to NaN.**



**mean\_wind\_speed = df\['Unnamed: 0'].mean()**

**print("Mean Wind Speed:", mean\_wind\_speed)**

**Mean Wind Speed: nan**



**import pandas as pd**



**# Identify the correct column for wind speed, which is 'Unnamed: 2'.**

**# The actual numeric data starts from row index 3.**

**# Convert the selected data to numeric, coercing any non-numeric values to NaN.**

**wind\_speed\_data = pd.to\_numeric(df\['Unnamed: 2'].iloc\[3:], errors='coerce')**



**# Calculate the mean of the wind speed data, ignoring any NaN values.**



**mean\_wind\_speed = wind\_speed\_data.mean()**

**print("Mean Wind Speed:", mean\_wind\_speed)**

**Mean Wind Speed: 6.884980974124811**



**Calculating the standard deviation**

**std\_wind\_speed = wind\_speed\_data.std()**

**print("Standard Deviation of Wind Speed:", std\_wind\_speed)**

**Standard Deviation of Wind Speed: 2.406251189589181**



**Calculating Time Distribution**

**1.Time distribution means: “What fraction of the total time does the wind spend in each speed range?” (for example, 0–2 m/s, 2–4 m/s)**



**2.Binning with pd.cut groups each measurement into one of these ranges, so we can count how many time steps fall in each range and convert that to a percentage?**



**If you do not create bins, value\_counts will either not work or will just count every exact wind speed value, which is usually unique or very scattered.​**



**As a result, we will not get a meaningful distribution (like “20% of the time wind is 4–6 m/s”); we will only have raw data points or a messy table of many different values, which does not describe variation with time in a clear way.**



**import pandas as pd**



**# Ensure df is available (assuming it's loaded from a previous cell, e.g., cell 7yagxUJDwJWd)**

**# Identify the correct column for wind speed, which is 'Unnamed: 2'.**

**# The actual numeric data starts from row index 3.**

**# Convert the selected data to numeric, coercing any non-numeric values to NaN.**

**wind\_speed\_data = pd.to\_numeric(df\['Unnamed: 2'].iloc\[3:], errors='coerce')**



**bins = \[0, 2, 4, 6, 8, 10, 12, 20]  # example in m/s**

**labels = \["0–2", "2–4", "4–6", "6–8", "8–10", "10–12", "12–20"]**



**# Use the already processed wind\_speed\_data for binning**

**df\["speed\_bin"] = pd.cut(wind\_speed\_data, bins=bins, labels=labels, right=False)**



**#Calculating the time distribution**

**time\_distribution = df\["speed\_bin"].value\_counts(normalize=True).sort\_index() \* 100**

**print(time\_distribution)**



**speed\_bin**

**0–2       4.474886**

**2–4       8.550228**

**4–6      16.503044**

**6–8      34.790715**

**8–10     28.358067**

**10–12     6.664764**

**12–20     0.658295**

**Name: proportion, dtype: float64**



**Develop the Frequency Distribution**



**freq\_table = df\["speed\_bin"].value\_counts().sort\_index()**

**print(freq\_table)**

**speed\_bin**

**0–2       2352**

**2–4       4494**

**4–6       8674**

**6–8      18286**

**8–10     14905**

**10–12     3503**

**12–20      346**

**Name: count, dtype: int64**



**#for Relative Frequency**

**rel\_freq\_table = df\["speed\_bin"].value\_counts(normalize=True).sort\_index() \* 100**

**print(rel\_freq\_table)**



**speed\_bin**

**0–2       4.474886**

**2–4       8.550228**

**4–6      16.503044**

**6–8      34.790715**

**8–10     28.358067**

**10–12     6.664764**

**12–20     0.658295**

**Name: proportion, dtype: float64**



**To convert your frequency distribution into a probability density function (PDF), we first turn frequencies into probabilities, then divide by the bin width.**

**# 2) Define speed intervals (bin edges) in m/s**

**bins = \[0, 2, 4, 6, 8, 10, 12, 20]  # example edges**

**labels = \["0–2", "2–4", "4–6", "6–8", "8–10", "10–12", "12–20"]**



**# 3) Assign each wind-speed value to a bin using the cleaned 'wind\_speed\_data'**

**df\["speed\_class"] = pd.cut(wind\_speed\_data, bins=bins, labels=labels, right=False)**



**# Print the head of the wind\_speed\_data and the new 'speed\_class' column**

**print(pd.concat(\[wind\_speed\_data.rename('WindSpeed'), df\['speed\_class']], axis=1).head())**

**\[ ]**

&#x20;**# 2) Define speed intervals (bin edges) in m/s**

**bins = \[0, 2, 4, 6, 8, 10, 12, 20]  # example edges**

**labels = \["0–2", "2–4", "4–6", "6–8", "8–10", "10–12", "12–20"]**



**# 3) Assign each wind-speed value to a bin using the cleaned 'wind\_speed\_data'**

**df\["speed\_class"] = pd.cut(wind\_speed\_data, bins=bins, labels=labels, right=False)**



**# Print the head of the wind\_speed\_data and the new 'speed\_class' column**

**print(pd.concat(\[wind\_speed\_data.rename('WindSpeed'), df\['speed\_class']], axis=1).head())**

&#x20;  **WindSpeed speed\_class**

**3        8.6        8–10**

**4        8.2        8–10**

**5        9.1        8–10**

**6        8.5        8–10**

**7        8.8        8–10**



**# 2) Define speed intervals (bin edges) in m/s**

**bins = \[0, 2, 4, 6, 8, 10, 12, 20]  # example edges**

**labels = \["0–2", "2–4", "4–6", "6–8", "8–10", "10–12", "12–20"]**



**# 3) Assign each wind-speed value to a bin using the cleaned 'wind\_speed\_data'**

**df\["speed\_class"] = pd.cut(wind\_speed\_data, bins=bins, labels=labels, right=False)**



**# Print the head of the wind\_speed\_data and the new 'speed\_class' column**

**print(pd.concat(\[wind\_speed\_data.rename('WindSpeed'), df\['speed\_class']], axis=1).head())**



&#x20;  **WindSpeed speed\_class**

**3        8.6        8–10**

**4        8.2        8–10**

**5        9.1        8–10**

**6        8.5        8–10**

**7        8.8        8–10**



**Frequency and probability for each bin.**



**First, get the frequency (count) in each bin; then convert it to probability by dividing by the total count.**



**# 4) Frequency distribution: how many values in each bin**

**freq = df\["speed\_class"].value\_counts().sort\_index()**

**print("Frequencies (counts) in each bin:")**

**print(freq)**



**# 5) Total number of observations**

**total = freq.sum()**

**print("Total observations:", total)**



**# 6) Convert frequency to probability**

**probabilities = freq / total   # each bin: frequency / total**

**print("Probabilities in each bin:")**

**print(probabilities)**





**Frequencies (counts) in each bin:**

**speed\_class**

**0–2       2352**

**2–4       4494**

**4–6       8674**

**6–8      18286**

**8–10     14905**

**10–12     3503**

**12–20      346**

**Name: count, dtype: int64**

**Total observations: 52560**

**Probabilities in each bin:**

**speed\_class**

**0–2      0.044749**

**2–4      0.085502**

**4–6      0.165030**

**6–8      0.347907**

**8–10     0.283581**

**10–12    0.066648**

**12–20    0.006583**

**Name: count, dtype: float64**





**Probability density function (PDF) per bin For a continuous PDF, the area under the curve must be 1. For each bin:**



**Probability in bin = P(bin) (from above).**



**Bin width = upper edge − lower edge.**



**PDF value in bin ≈ P(bin) / bin\_width.**





**import numpy as np**



**# 7) Bin widths (length of each interval)**

**bin\_widths = np.diff(bins)   # e.g., \[2, 2, 2, 2, 2, 8] for the example**



**# Make sure order matches labels/frequencies**

**prob\_values = probabilities.values**



**# 8) Compute PDF values: probability / bin width**

**pdf\_values = prob\_values / bin\_widths**



**# 9) Show full table: interval, frequency, probability, PDF**

**pdf\_table = pd.DataFrame({**

&#x20;   **"Speed\_interval": labels,**

&#x20;   **"Frequency": freq.values,**

&#x20;   **"Probability": prob\_values,**

&#x20;   **"Bin\_width": bin\_widths,**

&#x20;   **"PDF": pdf\_values**

**})**



**print(pdf\_table)**



&#x20; **Speed\_interval  Frequency  Probability  Bin\_width       PDF**

**0            0–2       2352     0.044749          2  0.022374**

**1            2–4       4494     0.085502          2  0.042751**

**2            4–6       8674     0.165030          2  0.082515**

**3            6–8      18286     0.347907          2  0.173954**

**4           8–10      14905     0.283581          2  0.141790**

**5          10–12       3503     0.066648          2  0.033324**

**6          12–20        346     0.006583          8  0.000823**



**#for checking**

**area\_check = np.sum(pdf\_values \* bin\_widths)**

**print("Sum(PDF \* bin\_width) ≈", area\_check)**

**#area under the curve (sum of PDF × bin width across all bins) should be equal to 1.**





**Sum(PDF \* bin\_width) ≈ 1.0**



**Plot the PDF**



**import matplotlib.pyplot as plt**



**plt.figure(figsize=(8, 5))**

**plt.hist(wind\_speed\_data, bins=bins, density=True, alpha=0.6, color='skyblue', edgecolor='black')**

**plt.xlabel('Wind Speed (m/s)')**

**plt.ylabel('Probability Density')**

**plt.title('Probability Density Function (PDF) of Wind Speed')**

**plt.show()**





**import matplotlib.pyplot as plt**

**#create time series graph of this wind data**

**plt.figure(figsize=(12, 4))**

**plt.plot(df.index\[3:], df\["Unnamed: 2"].iloc\[3:], color ="blue" , linewidth=0.7)**

**plt.xlabel("Time")**

**plt.ylabel("Wind Speed")**

**plt.title("Wind Speed Time Series")**



**#rotate x axis labels so they dont overlap**

**plt.xticks(rotation=45)**

**plt.tight\_layout()**

**plt.show()**





