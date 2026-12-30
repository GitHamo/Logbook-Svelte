<?php

function loadJson($filePath)
{
    return json_decode(file_get_contents($filePath), true);
}

function getMonthLabel($month)
{
    return date("F", mktime(0, 0, 0, $month, 1));
}

function groupByWeeks($days)
{
    $weeks = [];
    $currentWeek = null;

    foreach ($days as $date => $data) {
        $dt = new DateTime($date);
        $weekYear = $dt->format("o");
        $weekNum = $dt->format("W");
        $weekKey = "$weekYear-W$weekNum";

        if (!isset($weeks[$weekKey])) {
            $weeks[$weekKey] = [];
        }

        $weeks[$weekKey][] = [
            "label" => $dt->format("j"),
            "isOwn" => $data["isOwn"],
            "value" => $data["value"],
            "color" => $data["color"]
        ];
    }

    return $weeks;
}

function convertData($activity)
{
    $result = [];

    foreach ($activity as $item) {
        [$day, $month, $year] = explode('/', $item["day"]);
        $dt = DateTime::createFromFormat("d/m/Y", $item["day"]);
        $isoDate = $dt->format("Y-m-d");
        $labelYear = $dt->format("Y");
        $labelMonth = getMonthLabel((int)$month);

        if (!isset($result[$labelYear])) {
            $result[$labelYear] = [];
        }

        if (!isset($result[$labelYear][$labelMonth])) {
            $result[$labelYear][$labelMonth] = [];
        }

        $result[$labelYear][$labelMonth][$isoDate] = [
            "value" => $item["value"],
            "color" => $item["score"],
            "isOwn" => true // default, will adjust later
        ];
    }

    // Fill missing days to complete weeks
    foreach ($result as $year => &$months) {
        foreach ($months as $monthLabel => &$days) {
            $dates = array_keys($days);
            sort($dates);

            $firstDate = new DateTime(reset($dates));
            $lastDate = new DateTime(end($dates));

            $firstMonday = clone $firstDate;
            $firstMonday->modify('Monday this week');
            $lastSunday = clone $lastDate;
            $lastSunday->modify('Sunday this week');

            $period = new DatePeriod($firstMonday, new DateInterval('P1D'), $lastSunday->modify('+1 day'));
            foreach ($period as $date) {
                $isoDate = $date->format("Y-m-d");
                if (!isset($days[$isoDate])) {
                    $days[$isoDate] = [
                        "value" => null,
                        "color" => "#000000",
                        "isOwn" => false
                    ];
                }
            }

            ksort($days);
        }
    }

    // Format final structure
    $output = [];

    foreach ($result as $year => $months) {
        $yearEntry = [
            "label" => $year,
            "months" => []
        ];

        foreach ($months as $monthLabel => $days) {
            $weeks = groupByWeeks($days);
            $monthEntry = [
                "label" => $monthLabel,
                "weeks" => []
            ];

            foreach ($weeks as $weekKey => $weekDays) {
                $monthEntry["weeks"][] = [
                    "label" => $weekKey,
                    "days" => $weekDays
                ];
            }

            $yearEntry["months"][] = $monthEntry;
        }

        $output[] = $yearEntry;
    }

    return $output;
}

// Load and process
$inputPath = 'output.json';
$outputPath = 'transformed_output.json';

$data = loadJson($inputPath);
$formatted = convertData($data['activity']);

// Output result
// echo json_encode($formatted, JSON_PRETTY_PRINT);


// Write to file
file_put_contents($outputPath, json_encode($formatted, JSON_PRETTY_PRINT));
