use wasm_bindgen::prelude::*;

// Use integer tenths so equal measurements never produce a fractional overhang.
fn tenths(value: &str) -> Option<i32> {
    let value = value.trim();
    let (whole, digit) = match value.split_once([',', '.']) {
        Some((whole, digit)) if digit.len() == 1 && digit.as_bytes()[0].is_ascii_digit() => {
            (whole, i32::from(digit.as_bytes()[0] - b'0'))
        }
        Some(_) => return None,
        None => (value, 0),
    };
    if whole.len() > 4 || !whole.bytes().all(|b| b.is_ascii_digit()) {
        return None;
    }
    Some(whole.parse::<i32>().ok()? * 10 + digit)
}

#[wasm_bindgen]
pub fn rail_overhang_mm(body: &str, rail: &str) -> String {
    let (Some(body), Some(rail)) = (tenths(body).filter(|v| *v > 0), tenths(rail)) else {
        return "Проверьте размеры в мм. До края корпуса должно быть больше нуля. Допустима одна цифра после запятой, например 23,1.".into();
    };
    let delta = rail - body;
    let size = delta.abs();
    let mut mm = (size / 10).to_string();
    if size % 10 != 0 {
        mm.push_str(&format!(",{}", size % 10));
    }
    match delta {
        0 => "Конец планки совпадёт с краем корпуса.".into(),
        1.. => format!("Планка выступит на {mm} мм."),
        _ => format!("До края останется {mm} мм."),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn checks_both_sides_of_the_edge() {
        assert_eq!(rail_overhang_mm("23,1", "30"), "Планка выступит на 6,9 мм.");
        assert_eq!(rail_overhang_mm("32", "30"), "До края останется 2 мм.");
        assert_eq!(rail_overhang_mm("0.1", "0"), "До края останется 0,1 мм.");
        assert_eq!(
            rail_overhang_mm("39.9", "39,9"),
            "Конец планки совпадёт с краем корпуса."
        );
    }
    #[test]
    fn rejects_missing_or_ambiguous_measurements() {
        for bad in [
            "",
            "-1",
            "1e2",
            "30 мм",
            "30.11",
            "NaN",
            "1.2,0",
            "9999999999",
            "2.",
        ] {
            assert!(rail_overhang_mm(bad, "30").starts_with("Проверьте"));
            assert!(rail_overhang_mm("30", bad).starts_with("Проверьте"));
        }
        assert!(rail_overhang_mm("0", "30").starts_with("Проверьте"));
    }
}
