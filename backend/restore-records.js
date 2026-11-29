const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

async function restore() {
    let conn;
    try {
        conn = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT
        });

        console.log('✓ Connected to database');

        // 1. Schema Migrations: Make created_by nullable in missions
        try {
            // Check if foreign key exists before dropping
            const [fks] = await conn.query(`
                SELECT CONSTRAINT_NAME 
                FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
                WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'missions' AND COLUMN_NAME = 'created_by' AND REFERENCED_TABLE_NAME IS NOT NULL
            `, [process.env.DB_NAME]);

            for (const fk of fks) {
                try {
                    await conn.query(`ALTER TABLE missions DROP FOREIGN KEY \`${fk.CONSTRAINT_NAME}\``);
                    console.log(`✓ Dropped foreign key ${fk.CONSTRAINT_NAME}`);
                } catch (e) {
                    // Ignore if already dropped
                }
            }

            await conn.query(`ALTER TABLE missions MODIFY COLUMN created_by INT NULL`);
            console.log('✓ Made missions.created_by nullable');
        } catch (e) {
            console.log('Note (created_by):', e.message);
        }

        // Add image_url to missions
        try {
            await conn.query(`ALTER TABLE missions ADD COLUMN image_url VARCHAR(500) DEFAULT NULL`);
            console.log('✓ Added image_url to missions');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') console.log('✓ image_url already exists in missions');
            else console.log('Note (missions image_url):', e.message);
        }

        // Add image_url to satellites
        try {
            await conn.query(`ALTER TABLE satellites ADD COLUMN image_url VARCHAR(500) DEFAULT NULL`);
            console.log('✓ Added image_url to satellites');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') console.log('✓ image_url already exists in satellites');
            else console.log('Note (satellites image_url):', e.message);
        }

        // Add image_url to ground_stations
        try {
            await conn.query(`ALTER TABLE ground_stations ADD COLUMN image_url VARCHAR(500) DEFAULT NULL`);
            console.log('✓ Added image_url to ground_stations');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') console.log('✓ image_url already exists in ground_stations');
            else console.log('Note (ground_stations image_url):', e.message);
        }

        // Add altitude and velocity to telemetry
        try {
            await conn.query(`ALTER TABLE telemetry ADD COLUMN altitude DECIMAL(10,2) DEFAULT NULL`);
            console.log('✓ Added altitude to telemetry');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') console.log('✓ altitude already exists in telemetry');
            else console.log('Note (telemetry altitude):', e.message);
        }

        try {
            await conn.query(`ALTER TABLE telemetry ADD COLUMN velocity DECIMAL(10,2) DEFAULT NULL`);
            console.log('✓ Added velocity to telemetry');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') console.log('✓ velocity already exists in telemetry');
            else console.log('Note (telemetry velocity):', e.message);
        }

        // 2. Ensure ISRO Organization exists
        let orgId = 1;
        const [orgs] = await conn.query(`SELECT org_id FROM organizations WHERE org_name = 'ISRO' OR org_code = 'ISRO' LIMIT 1`);
        if (orgs.length > 0) {
            orgId = orgs[0].org_id;
        } else {
            const [res] = await conn.query(`
                INSERT INTO organizations (org_name, org_code, country, contact_email) 
                VALUES ('ISRO', 'ISRO', 'India', 'contact@isro.gov.in')
            `);
            orgId = res.insertId;
            console.log('✓ Inserted ISRO organization');
        }

        // 3. Clear existing sample data to prevent duplicate keys if partially inserted
        await conn.query(`SET FOREIGN_KEY_CHECKS = 0`);
        await conn.query(`DELETE FROM telemetry`);
        await conn.query(`DELETE FROM crew_logs`);
        await conn.query(`DELETE FROM anomalies`);
        await conn.query(`DELETE FROM commands`);
        await conn.query(`DELETE FROM mission_ground_stations`);
        await conn.query(`DELETE FROM ground_stations`);
        await conn.query(`DELETE FROM payloads`);
        await conn.query(`DELETE FROM satellites`);
        await conn.query(`DELETE FROM missions`);
        await conn.query(`SET FOREIGN_KEY_CHECKS = 1`);
        console.log('✓ Reset tables for clean sample restoration');

        // 4. Insert Missions
        // Mission 1: Chandrayaan-1
        const [m1] = await conn.query(`
            INSERT INTO missions (mission_id, mission_name, mission_type, mission_status, org_id, start_date, end_date, mission_description, budget, image_url, created_at)
            VALUES (1, 'Chandrayaan-1', 'Lunar', 'Completed', ?, '2006-11-20', '2009-08-29', 'India\\'s first lunar probe mission under the Chandrayaan program. Launched by ISRO, it made the breakthrough discovery of water molecules on the lunar surface.', 100000000.00, '/uploads/missions/chandrayaan2.jpg', '2025-11-17 00:00:00')
        `, [orgId]);

        // Mission 2: Chandrayaan-2
        const [m2] = await conn.query(`
            INSERT INTO missions (mission_id, mission_name, mission_type, mission_status, org_id, start_date, end_date, mission_description, budget, image_url, created_at)
            VALUES (2, 'Chandrayaan-2', 'Lunar', 'Completed', ?, '2008-11-15', '2020-02-18', 'Second lunar exploration mission developed by ISRO, consisting of a lunar orbiter, the Vikram lander, and the Pragyan rover.', 300000000.00, '/uploads/missions/chandrayaan2.jpg', '2025-11-17 00:00:00')
        `, [orgId]);

        console.log('✓ Restored 2 Missions (Chandrayaan-1, Chandrayaan-2)');

        // 5. Insert Satellites
        await conn.query(`
            INSERT INTO satellites (satellite_id, satellite_name, norad_id, mission_id, satellite_type, launch_date, weight_kg, status, current_battery_percentage, operational_life_years, image_url, created_at)
            VALUES 
            (1, 'Chandrayaan-1', '11222', 1, 'LEO', '2006-11-20', 1380.00, 'In Orbit', 50.00, 2, '/uploads/satellites/chandrayaan2-orbiter.jpg', '2025-11-17 00:00:00'),
            (2, 'Chandrayaan-2', '11225', 2, 'LEO', '2008-11-15', 2379.00, 'Lost', 40.00, 7, '/uploads/satellites/sat.jpg', '2025-11-17 00:00:00')
        `);
        console.log('✓ Restored 2 Satellites');

        // 6. Insert Ground Stations
        await conn.query(`
            INSERT INTO ground_stations (station_id, station_name, station_code, mission_id, latitude, longitude, country, antenna_type, status, uptime_percentage, image_url, created_at)
            VALUES 
            (1, 'Sriharikota', '1', 1, 13.72000000, 80.23000000, 'India', 'Parabolic Dish', 'Active', 50.00, '/uploads/groundstations/station1.jpg', '2025-11-17 00:00:00'),
            (2, 'Bengaluru', '2', 2, 12.97160000, 77.59460000, 'India', 'Deep Space Network', 'Active', 50.00, '/uploads/groundstations/station.jpg', '2025-11-17 00:00:00')
        `);
        console.log('✓ Restored 2 Ground Stations');

        // 7. Insert Anomalies
        await conn.query(`
            INSERT INTO anomalies (anomaly_id, satellite_id, mission_id, anomaly_type, severity, description, resolution_procedure, is_resolved, detected_at, created_at)
            VALUES 
            (1, 1, 1, 'Power Subsystem', 'Low', 'Battery of Chandrayaan-1 is dropping faster than usual', 'Recalibrated power distribution circuits and disabled non-essential payload heaters.', 0, '2025-11-17 10:15:00', '2025-11-17 10:15:00')
        `);
        console.log('✓ Restored 1 Anomaly (Low battery)');

        // 8. Insert Crew Logs
        await conn.query(`
            INSERT INTO crew_logs (log_id, mission_id, satellite_id, crew_member_name, crew_member_role, log_date, log_time, log_description, activity_type, duration_hours, created_at)
            VALUES 
            (1, 1, 1, 'Aditya Ram', 'Captain', '2007-01-17', '10:00:00', 'The mission is working without any issues', 'Mission status check', 2.00, '2025-11-17 00:00:00')
        `);
        console.log('✓ Restored 1 Crew Log (Aditya Ram)');

        // 9. Insert Telemetry
        await conn.query(`
            INSERT INTO telemetry (telemetry_id, satellite_id, timestamp, altitude, velocity, battery_percentage, cpu_temperature_celsius, memory_usage_percentage, solar_panel_voltage, link_quality_percentage, signal_strength_dbm, created_at)
            VALUES 
            (1, 1, NOW(), 408.00, 7660.00, 85.00, 45.00, 35.00, 28.50, 95.00, -75.00, NOW())
        `);
        console.log('✓ Restored 1 Telemetry Record');

        console.log('\n🎉 ALL PREVIOUS RECORDS RESTORED SUCCESSFULLY!');
        await conn.end();
    } catch (err) {
        console.error('RESTORE FAILED:', err);
        if (conn) await conn.end();
        process.exit(1);
    }
}

restore();
