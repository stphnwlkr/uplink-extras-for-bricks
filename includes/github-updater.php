<?php

namespace UplinkExtrasBricks\Updater;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const REPOSITORY = 'stphnwlkr/uplink-extras-for-bricks';
const REPOSITORY_URL = 'https://github.com/' . REPOSITORY;
const API_URL = 'https://api.github.com/repos/' . REPOSITORY;
const ASSET_PREFIX = 'uplink-extras-for-bricks-';

function token() {
	return defined( 'UPLINK_EXTRAS_GITHUB_TOKEN' ) ? trim( (string) constant( 'UPLINK_EXTRAS_GITHUB_TOKEN' ) ) : '';
}

function release() {
	$cache_key = 'uplink_extras_release_' . substr( hash( 'sha256', token() ), 0, 12 );
	$cached = get_site_transient( $cache_key );
	if ( is_array( $cached ) ) {
		return $cached;
	}

	$headers = [
		'Accept'               => 'application/vnd.github+json',
		'User-Agent'           => 'Uplink-Extras-for-Bricks/' . \UplinkExtrasBricks\VERSION,
		'X-GitHub-Api-Version' => '2022-11-28',
	];
	if ( token() ) {
		$headers['Authorization'] = 'Bearer ' . token();
	}

	$response = wp_safe_remote_get( API_URL . '/releases/latest', [ 'headers' => $headers, 'timeout' => 15 ] );
	if ( is_wp_error( $response ) || 200 !== wp_remote_retrieve_response_code( $response ) ) {
		return false;
	}

	$data = json_decode( wp_remote_retrieve_body( $response ), true );
	if ( ! is_array( $data ) || ! empty( $data['draft'] ) || ! empty( $data['prerelease'] ) || ! preg_match( '/^v?(\d+\.\d+\.\d+)$/', $data['tag_name'] ?? '', $matches ) ) {
		return false;
	}

	$version = $matches[1];
	$expected_name = ASSET_PREFIX . $version . '.zip';
	$public_url = REPOSITORY_URL . '/releases/download/' . $data['tag_name'] . '/' . $expected_name;
	foreach ( $data['assets'] ?? [] as $asset ) {
		if ( $expected_name !== ( $asset['name'] ?? '' ) || 'uploaded' !== ( $asset['state'] ?? '' ) || ! preg_match( '/^sha256:[a-f0-9]{64}$/i', $asset['digest'] ?? '' ) || empty( $asset['id'] ) || $public_url !== ( $asset['browser_download_url'] ?? '' ) ) {
			continue;
		}
		$release = [
			'version' => $version,
			'url'     => esc_url_raw( $data['html_url'] ?? REPOSITORY_URL . '/releases/tag/v' . $version ),
			'asset_id' => (int) $asset['id'],
			'public_url' => $public_url,
			'digest'  => strtolower( substr( $asset['digest'], 7 ) ),
		];
		set_site_transient( $cache_key, $release, 15 * MINUTE_IN_SECONDS );
		return $release;
	}
	return false;
}

function update( $update, $plugin_data, $plugin_file, $locales ) {
	unset( $plugin_data, $locales );
	if ( plugin_basename( \UplinkExtrasBricks\FILE ) !== $plugin_file ) {
		return $update;
	}

	$release = release();
	if ( ! $release ) {
		return false;
	}

	return [
		'id'           => REPOSITORY_URL,
		'slug'         => 'uplink-extras-for-bricks',
		'version'      => $release['version'],
		'url'          => $release['url'],
		'package'      => token() ? API_URL . '/releases/assets/' . $release['asset_id'] : $release['public_url'],
		'tested'       => '7.2',
		'requires'     => '6.5',
		'requires_php' => '8.3',
		'autoupdate'   => false,
	];
}

function download( $reply, $package, $upgrader, $hook_extra ) {
	unset( $upgrader );
	if ( false !== $reply || ( $hook_extra['plugin'] ?? '' ) !== plugin_basename( \UplinkExtrasBricks\FILE ) ) {
		return $reply;
	}

	$release = release();
	$expected_package = $release ? ( token() ? API_URL . '/releases/assets/' . $release['asset_id'] : $release['public_url'] ) : '';
	if ( ! $release || $expected_package !== $package ) {
		return $reply;
	}

	$temp = wp_tempnam( ASSET_PREFIX . $release['version'] . '.zip' );
	if ( ! $temp ) {
		return new \WP_Error( 'uplink_extras_temp_failed', __( 'Could not create a temporary file for the plugin update.', 'uplink-extras-for-bricks' ) );
	}
	if ( token() ) {
		$headers = [
			'Accept'               => 'application/octet-stream',
			'Authorization'        => 'Bearer ' . token(),
			'User-Agent'           => 'Uplink-Extras-for-Bricks/' . \UplinkExtrasBricks\VERSION,
			'X-GitHub-Api-Version' => '2022-11-28',
		];
		$response = wp_safe_remote_get( $package, [ 'headers' => $headers, 'timeout' => 60, 'redirection' => 0, 'stream' => true, 'filename' => $temp ] );
	} else {
		$response = wp_safe_remote_get( $package, [ 'timeout' => 60, 'stream' => true, 'filename' => $temp ] );
	}
	if ( is_wp_error( $response ) ) {
		wp_delete_file( $temp );
		return $response;
	}

	if ( 302 === wp_remote_retrieve_response_code( $response ) ) {
		$location = wp_remote_retrieve_header( $response, 'location' );
		$host = is_string( $location ) ? wp_parse_url( $location, PHP_URL_HOST ) : '';
		if ( ! is_string( $location ) || 'https' !== wp_parse_url( $location, PHP_URL_SCHEME ) || ! is_string( $host ) || ! str_ends_with( strtolower( $host ), '.githubusercontent.com' ) ) {
			wp_delete_file( $temp );
			return new \WP_Error( 'uplink_extras_bad_redirect', __( 'GitHub returned an unexpected update download location.', 'uplink-extras-for-bricks' ) );
		}
		$response = wp_safe_remote_get( $location, [ 'timeout' => 60, 'stream' => true, 'filename' => $temp ] );
	}

	if ( is_wp_error( $response ) || 200 !== wp_remote_retrieve_response_code( $response ) || ! is_file( $temp ) || ! hash_equals( $release['digest'], hash_file( 'sha256', $temp ) ) ) {
		wp_delete_file( $temp );
		return new \WP_Error( 'uplink_extras_download_failed', __( 'The plugin ZIP could not be downloaded or did not match its published checksum.', 'uplink-extras-for-bricks' ) );
	}
	return $temp;
}

add_filter( 'update_plugins_github.com', __NAMESPACE__ . '\\update', 10, 4 );
add_filter( 'upgrader_pre_download', __NAMESPACE__ . '\\download', 10, 4 );

